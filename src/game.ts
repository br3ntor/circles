import { Goal, Guardian, Player } from "./game-objects";
import { ParticleManager } from "./managers/ParticleManager";
import { StateMachine } from "./fsm/StateMachine";
import { LoadingState } from "./fsm/LoadingState";
import { PausedState } from "./fsm/PausedState";
import { PlayingState } from "./fsm/PlayingState";
import { ReadyToStartState } from "./fsm/ReadyToStartState";
import { LevelManager } from "./managers/LevelManager";
import { Renderer } from "./managers/Renderer";
import { gameConfig } from "./config/game-config";
import { Timer } from "./game-objects/Timer";
import { ScoreManager } from "./managers/ScoreManager";
import { UIManager } from "./managers/UIManager";
import { CollisionManager } from "./managers/CollisionManager";
import { SoundManager } from "./managers/SoundManager";
import { AnimatedMainMenuManager } from "./managers/AnimatedMainMenuManager";
import { EmitterManager } from "./managers/EmitterManager";
import ThemeManager, { Theme } from "./managers/ThemeManager";
import DebugManager from "./managers/DebugManager";
import { debugSettings } from "./config/debug-settings";
const isDev = import.meta.env.DEV;
const baseAssetsPath = isDev
  ? "/circles/sounds"
  : "https://westcoastnoobs.com/assets";

export class Game {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  mouse: { x: number; y: number };
  player!: Player; // Initialized by LevelManager
  goal: Goal;
  particleManager: ParticleManager;
  guardians: Guardian[];
  stateMachine: StateMachine;
  levelManager: LevelManager;
  renderer: Renderer;
  frameRequest: number;
  time: number;
  lastTime: number;
  timer: Timer;
  scoreManager: ScoreManager;
  uiManager: UIManager;
  collisionManager: CollisionManager;
  soundManager: SoundManager;
  animatedMainMenuManager: AnimatedMainMenuManager;
  isFrozen: boolean;
  emitterManager: EmitterManager;
  debugManager?: DebugManager;

  constructor() {
    this.canvas = document.getElementById("canvas") as HTMLCanvasElement;
    this.ctx = this.canvas.getContext("2d")!;
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;
    this.canvas.style.background = "#0c0c0c";
    this.mouse = { x: 0, y: 0 };
    this.goal = new Goal(
      this.canvas.width / 1.2,
      this.canvas.height / 2,
      gameConfig.goal.radius
    );
    this.particleManager = new ParticleManager(this.canvas, this.goal);
    this.guardians = [];
    this.stateMachine = new StateMachine();
    this.levelManager = new LevelManager(this);
    this.timer = new Timer();
    this.scoreManager = ScoreManager.getInstance();
    this.uiManager = UIManager.getInstance();
    this.uiManager.setTimer(this.timer);
    this.renderer = new Renderer(this);
    this.collisionManager = new CollisionManager(this.canvas);
    this.frameRequest = 0;
    this.time = 0;
    this.lastTime = performance.now();

    this.soundManager = SoundManager.getInstance();
    this.animatedMainMenuManager = new AnimatedMainMenuManager(this);
    this.isFrozen = false;
    this.emitterManager = new EmitterManager();
    ThemeManager.subscribe(this.handleThemeChange);
    if (isDev) {
      this.debugManager = DebugManager.getInstance(this);
    }
  }

  private handleThemeChange = (theme: Theme) => {
    if (this.player) {
      this.player.updateTheme(theme);
    }
    this.guardians.forEach((g) => g.updateTheme(theme));
    this.particleManager.getParticles().forEach((p) => p.updateTheme(theme));
  };

  public async init() {
    this.stateMachine.transitionTo(new LoadingState(this));
    this.animate();
  }

  async loadSounds() {
    await this.soundManager.loadSound(
      "level1",
      `${baseAssetsPath}/Half-Life02.mp3`
    );
    await this.soundManager.loadSound(
      "level2",
      `${baseAssetsPath}/Half-Life19.mp3`
    );
    await this.soundManager.loadSound(
      "player-death",
      `${baseAssetsPath}/squeaky.ogg`
    );
    await this.soundManager.loadSound(
      "particle-collision",
      `${baseAssetsPath}/match-ready.ogg`
    );
    // await this.soundManager.loadSound(
    //   "particle-goal-collision",
    //   "/sounds/particle-goal-collision.wav"
    // );
    await this.soundManager.loadSound(
      "level-complete",
      `${baseAssetsPath}/cow_moo_1.ogg`
    );

    await this.soundManager.loadSound(
      "menu-select",
      `${baseAssetsPath}/wpn_select.wav`
    );
  }

  initAudio(): void {
    this.soundManager.resumeAudioContext();
  }

  reset() {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    // Should prob do this but not 100% sure why
    this.time = 0;
    this.lastTime = performance.now();

    this.goal = new Goal(
      this.canvas.width / 1.2,
      this.canvas.height / 2,
      gameConfig.goal.radius
    );

    this.levelManager.reset();
    this.particleManager.clearParticles();
    this.emitterManager.clear();
    this.scoreManager.reset();
    this.timer.reset();
    this.stateMachine.transitionTo(new ReadyToStartState(this));
  }

  // Main loop
  animate() {
    this.debugManager?.begin();
    cancelAnimationFrame(this.frameRequest);
    this.frameRequest = requestAnimationFrame(() => this.animate());

    const now = performance.now();
    const deltaTime = (now - this.lastTime) / 1000;
    if (
      !(this.stateMachine.currentState instanceof PausedState) &&
      !this.isFrozen
    ) {
      this.time += deltaTime;
    }
    this.lastTime = now;

    this.update(deltaTime, this.time);
    this.draw();
    this.debugManager?.end();
  }

  pause() {
    if (this.stateMachine.currentState instanceof PlayingState) {
      this.stateMachine.transitionTo(
        new PausedState(this, this.stateMachine.currentState!)
      );
      this.soundManager.pauseMusic();
      this.timer.pause();
    }
  }

  resume() {
    const currentState = this.stateMachine.currentState;
    if (currentState instanceof PausedState) {
      this.soundManager.resumeMusic();
      this.timer.resume();
      this.lastTime = performance.now();

      if (currentState.previousState) {
        this.stateMachine.transitionTo(currentState.previousState);
      } else {
        this.stateMachine.transitionTo(new PlayingState(this));
      }
    }
  }

  freeze() {
    this.isFrozen = true;
    this.soundManager.pauseMusic();
  }

  unfreeze() {
    this.isFrozen = false;
    if (!(this.stateMachine.currentState instanceof PausedState)) {
      this.soundManager.resumeMusic();
    }
    this.lastTime = performance.now();
  }

  update(deltaTime: number, time: number) {
    this.stateMachine.update(deltaTime, time);
    if (isDev) {
      debugSettings.particleCount = this.particleManager.getParticles().length;
    }
  }

  draw() {
    this.renderer.draw();
  }
}

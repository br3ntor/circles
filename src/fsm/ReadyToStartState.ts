import { State } from "./State";
import { MainMenuState } from "./MainMenuState";
import { PlayingState } from "./PlayingState";
import { distance } from "../lib/utils";

export class ReadyToStartState extends State {
  private levelAlreadyLoaded: boolean;

  constructor(game: any, levelAlreadyLoaded = false) {
    super(game);
    this.levelAlreadyLoaded = levelAlreadyLoaded;
  }

  public enter(): void {
    if (!this.levelAlreadyLoaded) {
      // Clear previous state before loading
      this.game.particleManager.clearParticles();
      this.game.emitterManager.clear();

      // Load the new level
      this.game.levelManager.loadLevel();

      // Create the initial particles for the "ready" screen
      // Create the initial particles for the "ready" screen
      this.game.emitterManager.initialEmit();
      this.levelAlreadyLoaded = true;
    }
    this.game.particleManager.freeze();
  }

  public update(deltaTime: number, time: number): void {
    // Emitter updates are now handled in the PlayingState
  }

  public draw(ctx: CanvasRenderingContext2D): void {
    this.game.particleManager.draw(ctx);
    this.game.goal.draw(ctx);
    this.game.player.draw(ctx);
    this.game.guardians.forEach((g) => g.draw(ctx));
    this.game.uiManager.drawReadyUI(ctx, this.game);
  }

  public handleInput(event: KeyboardEvent | MouseEvent) {
    if (event.type === "contextmenu") {
      this.game.reset();
      return;
    }
    if (event instanceof KeyboardEvent && event.key === "Escape") {
      this.game.stateMachine.transitionTo(new MainMenuState(this.game));
    }
    if (
      event instanceof KeyboardEvent &&
      (event.key === " " || event.code === "Space")
    ) {
      this.startGame();
    }

    if (event instanceof MouseEvent) {
      const clickDistance = distance(
        event.clientX,
        event.clientY,
        this.game.player.x,
        this.game.player.y
      );

      if (clickDistance < this.game.player.radius) {
        this.startGame();
      }
    }
  }

  private startGame(): void {
    if (!this.game.soundManager.getStarted()) {
      this.game.initAudio();
    }
    const levelMusic = this.game.levelManager.getCurrentLevelMusic();
    if (levelMusic) {
      this.game.soundManager.playMusic(levelMusic);
    }
    this.game.stateMachine.transitionTo(new PlayingState(this.game));
  }
}

import { EventBus } from "./systems/EventBus";
import { EntityManager } from "./systems/EntityManager";
import { createEntityFromConfig } from "./entity-factories/createEntity";
import { TimeSystem } from "./systems/TimeSystem";
import { ThemeSystem } from "./systems/ThemeSystem";
import { InputSystem } from "./systems/InputSystem";
import { GameStateSystem } from "./systems/GameStateSystem";
import { AudioSystem } from "./systems/AudioSystem";
import { levels } from "./config/ecs/level-configs";
import { ChangeStateEvent } from "./events/GameEvents";
import { PlayMusicEvent } from "./events/AudioEvents";
import { ALL_SYSTEMS } from "./systems";
import { System } from "./systems/System";
import { RenderSystem, UIRenderSystem } from "./systems";
import { SystemContext } from "./systems/SystemContext";

const isDev = import.meta.env.DEV;
const baseAssetsPath = isDev
  ? "/circles/sounds"
  : "https://westcoastnoobs.com/assets";

export class Game {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private eventBus = new EventBus();
  private entityManager = new EntityManager();
  private timeSystem = new TimeSystem();
  private audioSystem = new AudioSystem(this.eventBus);
  private gameStateSystem = new GameStateSystem(
    this.eventBus,
    this,
    this.entityManager
  );
  private logicSystems: System[] = [];
  private renderSystems: System[] = [];

  private frameRequest: number;
  private isFrozen = false;
  private currentLevel = 0;

  constructor() {
    this.canvas = document.getElementById("canvas") as HTMLCanvasElement;
    this.ctx = this.canvas.getContext("2d")!;
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;
    ThemeSystem.getInstance().setCanvas(this.canvas);
    ThemeSystem.getInstance().setEventBus(this.eventBus);

    // Event listeners for input setup here
    new InputSystem(this.eventBus);

    for (const SystemClass of ALL_SYSTEMS) {
      let system;
      // @ts-ignore
      const s = new SystemClass(
        this.entityManager,
        this.eventBus,
        this.canvas,
        this.audioSystem
      );
      system = s;

      if (system instanceof RenderSystem || system instanceof UIRenderSystem) {
        this.renderSystems.push(system);
      } else {
        this.logicSystems.push(system);
      }
    }
    this.frameRequest = 0;
  }

  public getCanvas(): HTMLCanvasElement {
    return this.canvas;
  }

  public getEntityManager(): EntityManager {
    return this.entityManager;
  }

  public getAudioSystem(): AudioSystem {
    return this.audioSystem;
  }

  public getEventBus(): EventBus {
    return this.eventBus;
  }

  public async init() {
    await this.loadSounds();
    // this.createPersistentEntities();
    this.eventBus.publish("changeState", new ChangeStateEvent("mainMenu"));
    this.animate();
  }

  private async loadSounds() {
    await this.audioSystem.loadSound(
      "level1",
      `${baseAssetsPath}/Half-Life02.mp3`
    );
    await this.audioSystem.loadSound(
      "level2",
      `${baseAssetsPath}/Half-Life19.mp3`
    );
    await this.audioSystem.loadSound(
      "player-death",
      `${baseAssetsPath}/squeaky.ogg`
    );
    await this.audioSystem.loadSound(
      "particle-collision",
      `${baseAssetsPath}/match-ready.ogg`
    );
    await this.audioSystem.loadSound(
      "level-complete",
      `${baseAssetsPath}/cow_moo_1.ogg`
    );
    await this.audioSystem.loadSound(
      "menu-select",
      `${baseAssetsPath}/wpn_select.wav`
    );
  }

  public reset() {
    this.entityManager = new EntityManager();
    this.loadLevel(this.currentLevel);
    this.eventBus.publish("changeState", new ChangeStateEvent("readyToStart"));
  }

  public pause() {
    this.audioSystem.pauseMusic();
    this.eventBus.publish("changeState", new ChangeStateEvent("paused"));
  }

  public resume() {
    this.audioSystem.resumeMusic();
    this.eventBus.publish("changeState", new ChangeStateEvent("playing"));
  }

  public freeze() {
    this.isFrozen = true;
    this.audioSystem.mute();
  }

  public unfreeze() {
    this.isFrozen = false;
    this.audioSystem.unmute();
    this.timeSystem.reset();
  }

  private loadLevel(levelIndex: number) {
    this.currentLevel = levelIndex;
    const level = levels[levelIndex];
    if (level.music) {
      this.eventBus.publish("playMusic", new PlayMusicEvent(level.music));
    }
    for (const entityConfig of level.entities) {
      createEntityFromConfig(this.entityManager, entityConfig);
    }
  }

  private animate() {
    cancelAnimationFrame(this.frameRequest);
    this.frameRequest = requestAnimationFrame(() => this.animate());
    const now = performance.now();
    this.timeSystem.update(now);
    const deltaTime = this.timeSystem.deltaTime;

    if (!this.isFrozen) {
      this.update(deltaTime);
    }
    this.draw();
  }

  private update(deltaTime: number) {
    const context: SystemContext = {
      deltaTime,
      unscaledDeltaTime: this.timeSystem.unscaledDeltaTime,
      ctx: this.ctx,
    };
    this.gameStateSystem.update(deltaTime, this.timeSystem.unscaledDeltaTime);
    for (const system of this.logicSystems) {
      system.update(context);
    }
  }

  private draw() {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    const context: SystemContext = {
      deltaTime: this.timeSystem.deltaTime,
      unscaledDeltaTime: this.timeSystem.unscaledDeltaTime,
      ctx: this.ctx,
    };
    for (const system of this.renderSystems) {
      system.draw(context);
    }
  }
}

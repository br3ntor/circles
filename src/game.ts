import { EventBus } from "./systems/EventBus";
import { EntityManager } from "./systems/EntityManager";
import { createEntityFromConfig } from "./entity-factories/createEntity";
import { TimeSystem } from "./systems/TimeSystem";
import { ThemeSystem } from "./systems/ThemeSystem";
import { InputSystem } from "./systems/InputSystem";
import { GameStateSystem } from "./systems/GameStateSystem";
import { AudioSystem } from "./systems/AudioSystem";
import { MovementSystem } from "./systems/MovementSystem";
import { RenderSystem } from "./systems/RenderSystem";
import { UIRenderSystem } from "./systems/UIRenderSystem";
import { ImageRenderSystem } from "./systems/ImageRenderSystem";
import { CollisionSystem } from "./systems/CollisionSystem";
import { LifetimeSystem } from "./systems/LifetimeSystem";
import { EmitterSystem } from "./systems/EmitterSystem";
import { PatternSystem } from "./systems/PatternSystem";
import { CleanupSystem } from "./systems/CleanupSystem";
import { AnimatedGradientSystem } from "./systems/AnimatedGradientSystem";
import { BehaviorSystem } from "./systems/BehaviorSystem";
import { FollowMouseSystem } from "./systems/FollowMouseSystem";
import { WallBounceSystem } from "./systems/WallBounceSystem";
import { WallWrapSystem } from "./systems/WallWrapSystem";
import { WallSeamlessWrapSystem } from "./systems/WallSeamlessWrapSystem";
import { levels } from "./config/ecs/level-configs";
import { ChangeStateEvent } from "./events/GameEvents";
import { PlayMusicEvent } from "./events/AudioEvents";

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
  private movementSystem = new MovementSystem(this.entityManager);
  private renderSystem: RenderSystem;
  private uiRenderSystem: UIRenderSystem;
  private imageRenderSystem: ImageRenderSystem;
  private collisionSystem: CollisionSystem;
  private lifetimeSystem = new LifetimeSystem(this.entityManager);
  private emitterSystem = new EmitterSystem(this.entityManager);
  private patternSystem = new PatternSystem(this.entityManager);
  private cleanupSystem = new CleanupSystem(this.entityManager);
  private behaviorSystem = new BehaviorSystem(this.entityManager);
  private followMouseSystem: FollowMouseSystem;
  private wallBounceSystem: WallBounceSystem;
  private wallWrapSystem: WallWrapSystem;
  private wallSeamlessWrapSystem: WallSeamlessWrapSystem;
  private animatedGradientSystem = new AnimatedGradientSystem(
    this.entityManager,
    this
  );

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
    this.renderSystem = new RenderSystem(this.entityManager, this.ctx);
    this.uiRenderSystem = new UIRenderSystem(this.entityManager, this.ctx);
    this.imageRenderSystem = new ImageRenderSystem(
      this.entityManager,
      this.ctx,
      this.eventBus
    );
    this.collisionSystem = new CollisionSystem(
      this.entityManager,
      this.eventBus,
      this.canvas
    );
    this.wallBounceSystem = new WallBounceSystem(
      this.entityManager,
      this.canvas
    );
    this.wallWrapSystem = new WallWrapSystem(this.entityManager, this.canvas);
    this.wallSeamlessWrapSystem = new WallSeamlessWrapSystem(
      this.entityManager,
      this.canvas
    );
    this.followMouseSystem = new FollowMouseSystem(
      this.entityManager,
      this.eventBus
    );
    new InputSystem(this.eventBus, this.entityManager);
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
    this.gameStateSystem.update(deltaTime, this.timeSystem.unscaledDeltaTime);
    this.movementSystem.update(deltaTime);
    this.collisionSystem.update(deltaTime);
    this.wallBounceSystem.update();
    this.wallWrapSystem.update();
    this.wallSeamlessWrapSystem.update();
    this.lifetimeSystem.update(deltaTime);
    this.emitterSystem.update(deltaTime);
    this.patternSystem.update();
    this.behaviorSystem.update(deltaTime);
    this.animatedGradientSystem.update(deltaTime);
    this.followMouseSystem.update(deltaTime);
    this.cleanupSystem.update();
  }

  private draw() {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    this.renderSystem.update();
    this.uiRenderSystem.update();
    this.imageRenderSystem.update();
  }
}

import { EventBus } from "./core/EventBus";
import {
  BoundingBoxComponent,
  ClickableComponent,
  ImageComponent,
  PositionComponent,
  RenderComponent,
  UIComponent,
  PersistentUIComponent,
  TextComponent,
} from "./components";
import { WallComponent } from "./components/wall/WallComponent";
import { EntityManager, Entity } from "./core/EntityManager";
import { AssetManager } from "./managers/AssetManager";
import { TimeSystem } from "./systems/TimeSystem";
import { ThemeSystem } from "./systems/ThemeSystem";
import { InputSystem } from "./systems/InputSystem";
import { GameStateSystem } from "./systems/GameStateSystem";
import { AudioSystem } from "./systems/AudioSystem";
import { ChangeStateEvent } from "./events/GameEvents";
import { ResizeEvent } from "./events/InputEvents";
import { ALL_SYSTEMS } from "./systems";
import { System } from "./systems/System";
import {
  CollisionSystem,
  DebugSystem,
  RenderSystem,
  UIRenderSystem,
  TransitionSystem,
} from "./systems";
import { SystemContext } from "./core/SystemContext";
import { gameConfig } from "./config/game-config";
import { Vector2 } from "./lib/Vector2";
import { levels } from "./config/ecs/level-configs";
import { createEntityFromConfig } from "./entity-factories/createEntity";
import { createGuardian } from "./entity-factories/createGuardian";
import { LevelSetup } from "./types/level-setup";

export class Game {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private eventBus = new EventBus();
  private entityManager = new EntityManager();
  private assetManager = new AssetManager();
  private timeSystem = new TimeSystem();
  private audioSystem = new AudioSystem(this.eventBus, this.assetManager);
  private gameStateSystem = new GameStateSystem(
    this.eventBus,
    this,
    this.entityManager
  );
  private logicSystems: System[] = [];
  private renderSystems: System[] = [];
  private collisionSystem: CollisionSystem | undefined;
  private debugSystem: DebugSystem | undefined;
  private transitionSystem: TransitionSystem | undefined;

  private frameRequest: number;
  private isFrozen = false;
  public currentLevel = 0;

  constructor() {
    this.canvas = document.getElementById("canvas") as HTMLCanvasElement;
    this.ctx = this.canvas.getContext("2d")!;
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;
    ThemeSystem.getInstance().setCanvas(this.canvas);
    ThemeSystem.getInstance().setEventBus(this.eventBus);

    // Event listeners for input setup here
    new InputSystem(this.eventBus);

    this.eventBus.subscribe("resize", (event: ResizeEvent) => {
      this.canvas.width = event.width;
      this.canvas.height = event.height;

      this.collisionSystem?.resize(event.width, event.height);

      const currentState = this.gameStateSystem.currentState;
      if (currentState) {
        currentState.onResize(event.width, event.height);
      }
    });

    for (const SystemClass of ALL_SYSTEMS) {
      let system;
      if (SystemClass.name === "UIRenderSystem") {
        system = new UIRenderSystem(
          this.entityManager,
          this.eventBus,
          this.canvas,
          this.audioSystem,
          this.assetManager
        );
      } else if (SystemClass.name === "DebugSystem") {
        const collisionSystem = this.logicSystems.find(
          (s) => s instanceof CollisionSystem
        ) as CollisionSystem;
        system = new DebugSystem(
          this.entityManager,
          this.eventBus,
          this.canvas,
          this.assetManager,
          collisionSystem
        );
      } else {
        // @ts-ignore
        system = new SystemClass(
          this.entityManager,
          this.eventBus,
          this.canvas,
          this.assetManager
        );
      }

      if (system instanceof DebugSystem) {
        this.debugSystem = system;
      } else if (system instanceof TransitionSystem) {
        this.transitionSystem = system;
      } else if (
        system instanceof RenderSystem ||
        system instanceof UIRenderSystem
      ) {
        this.renderSystems.push(system);
      }
      if (system) {
        if (system instanceof CollisionSystem) {
          this.collisionSystem = system;
        }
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

  public getGameStateSystem(): GameStateSystem {
    return this.gameStateSystem;
  }

  public getEventBus(): EventBus {
    return this.eventBus;
  }

  public getAssetManager(): AssetManager {
    return this.assetManager;
  }

  public getRenderSystem(): RenderSystem | undefined {
    return this.renderSystems.find((s) => s instanceof RenderSystem) as
      | RenderSystem
      | undefined;
  }

  public getUIRenderSystem(): UIRenderSystem | undefined {
    return this.renderSystems.find((s) => s instanceof UIRenderSystem) as
      | UIRenderSystem
      | undefined;
  }

  public async init() {
    await this.loadAssets();
    this.createPersistentEntities();
    this.eventBus.publish("changeState", new ChangeStateEvent("mainMenu"));
    this.animate();
  }

  private async loadAssets() {
    const { sounds, soundIcon, themeIcon } = gameConfig.ui;

    const soundPromises = Object.entries(sounds).map(([name, path]) =>
      this.assetManager.loadSound(name, path)
    );

    const imagePromises = [
      this.assetManager.loadImage("sound-on-light", soundIcon.light.on),
      this.assetManager.loadImage("sound-off-light", soundIcon.light.off),
      this.assetManager.loadImage("sound-on-dark", soundIcon.dark.on),
      this.assetManager.loadImage("sound-off-dark", soundIcon.dark.off),
      this.assetManager.loadImage("theme-light", themeIcon.light),
      this.assetManager.loadImage("theme-dark", themeIcon.dark),
    ];

    await Promise.all([...soundPromises, ...imagePromises]);
  }

  public cleanup() {
    console.log("Cleaning up entities...");
    const entitiesToKeep = this.entityManager.queryEntities([
      "PersistentUIComponent",
    ]);
    const allEntities = this.entityManager.getAllEntities();

    for (const entity of allEntities) {
      if (!entitiesToKeep.includes(entity)) {
        this.entityManager.destroyEntity(entity);
      }
    }
  }

  public pause() {
    this.audioSystem.pauseMusic();
    this.eventBus.publish("changeState", new ChangeStateEvent("paused"));
  }

  public resume() {
    this.audioSystem.resumeMusic();
    this.eventBus.publish("changeState", new ChangeStateEvent("playing"));
  }

  public nextLevel() {
    this.currentLevel++;
  }

  public loadLevelSetup(): LevelSetup | null {
    console.log("Loading level setup...");
    const levelConfig = levels[this.currentLevel];
    if (!levelConfig) {
      console.error("Level not found:", this.currentLevel);
      return null;
    }

    const particleEntities: Entity[] = [];
    let playerEntity: Entity;
    let goalEntity: Entity;
    const guardianEntities: Entity[] = [];

    // Create player
    if (levelConfig.player) {
      playerEntity = createEntityFromConfig(
        this.entityManager,
        this.assetManager,
        levelConfig.player,
        this.canvas.width,
        this.canvas.height
      );
    } else {
      // Handle the case where player is not defined in the config
      // For now, let's throw an error or return null
      console.error("Player config is missing for the current level");
      return null;
    }

    // Create goal
    if (levelConfig.goal) {
      goalEntity = createEntityFromConfig(
        this.entityManager,
        this.assetManager,
        levelConfig.goal,
        this.canvas.width,
        this.canvas.height
      );
    } else {
      console.error("Goal config is missing for the current level");
      return null;
    }

    // Create guardians
    if (levelConfig.guardians && goalEntity) {
      const guardianCount = levelConfig.guardians.count;
      const spaceBetween = 1 / guardianCount;
      let angle = 0;
      for (let i = 0; i < guardianCount; i++) {
        const goalRender = this.entityManager.getComponent(
          goalEntity,
          "RenderComponent"
        ) as RenderComponent;
        const initialDistance = gameConfig.guardians.radius;
        const maxDistance =
          goalRender.radius + gameConfig.guardians.orbitRadius;
        const guardian = createGuardian(
          this.entityManager,
          goalEntity,
          initialDistance,
          angle * Math.PI * 2,
          maxDistance
        );
        guardianEntities.push(guardian);
        angle += spaceBetween;
      }
    }

    // Create particles
    if (levelConfig.particles) {
      for (const particleConfig of levelConfig.particles) {
        const particle = createEntityFromConfig(
          this.entityManager,
          this.assetManager,
          particleConfig,
          this.canvas.width,
          this.canvas.height
        );
        particleEntities.push(particle);
      }
    }

    // Play music
    if (levelConfig.music) {
      this.audioSystem.playMusic(levelConfig.music);
    }

    const wallEntity = this.entityManager.createEntity();
    this.entityManager.addComponent(wallEntity, new WallComponent());
    this.entityManager.addComponent(
      wallEntity,
      new PositionComponent(new Vector2(0, 0))
    );

    const startMessageEntity = this.entityManager.createEntity();
    this.entityManager.addComponent(
      startMessageEntity,
      new PositionComponent(
        new Vector2(this.canvas.width / 2, this.canvas.height - 200)
      )
    );
    this.entityManager.addComponent(
      startMessageEntity,
      new TextComponent(
        gameConfig.ui.startMessage,
        gameConfig.ui.startFont,
        ThemeSystem.getInstance().getThemeColors().primary
      )
    );

    return {
      wallEntity,
      startMessageEntity,
      particleEntities,
      playerEntity,
      goalEntity,
      guardianEntities,
    };
  }

  // Freeze all systems except the transition system
  public freezeSimulation(stopAudio = false) {
    this.isFrozen = true;
    if (stopAudio) {
      this.audioSystem.suspend();
    }
  }

  public unfreezeSimulation(resumeAudio = false) {
    this.isFrozen = false;
    if (resumeAudio) {
      this.audioSystem.resume();
    }
    this.timeSystem.reset();
  }

  private createPersistentEntities() {
    // Sound Icon
    const soundIcon = this.entityManager.createEntity();
    const soundIconConfig = gameConfig.ui.soundIcon;
    const initialTheme = ThemeSystem.getInstance().getCurrentTheme();
    const initialMuteState = this.audioSystem.getMuted();
    const initialIconName = `sound-${
      initialMuteState ? "off" : "on"
    }-${initialTheme}`;
    const soundIconImage = this.assetManager.getImage(initialIconName);

    if (soundIconImage) {
      this.entityManager.addComponent(
        soundIcon,
        new PositionComponent(new Vector2(soundIconConfig.x, soundIconConfig.y))
      );
      this.entityManager.addComponent(
        soundIcon,
        new ImageComponent(
          soundIconImage,
          soundIconConfig.width,
          soundIconConfig.height,
          "sound-icon"
        )
      );
      this.entityManager.addComponent(
        soundIcon,
        new BoundingBoxComponent(soundIconConfig.width, soundIconConfig.height)
      );
      this.entityManager.addComponent(
        soundIcon,
        new ClickableComponent(() => {
          this.eventBus.publish("toggleMute");
        })
      );
      this.entityManager.addComponent(soundIcon, new UIComponent());
      this.entityManager.addComponent(soundIcon, new PersistentUIComponent());
    }

    // Theme Icon
    const themeIcon = this.entityManager.createEntity();
    const themeIconConfig = gameConfig.ui.themeIcon;
    const themeIconImage = this.assetManager.getImage("theme-dark"); // Default image
    if (themeIconImage) {
      this.entityManager.addComponent(
        themeIcon,
        new PositionComponent(new Vector2(themeIconConfig.x, themeIconConfig.y))
      );
      this.entityManager.addComponent(
        themeIcon,
        new ImageComponent(
          themeIconImage,
          themeIconConfig.width,
          themeIconConfig.height,
          "theme-icon"
        )
      );
      this.entityManager.addComponent(
        themeIcon,
        new BoundingBoxComponent(themeIconConfig.width, themeIconConfig.height)
      );
      this.entityManager.addComponent(
        themeIcon,
        new ClickableComponent(() => {
          this.eventBus.publish("toggleTheme");
        })
      );
      this.entityManager.addComponent(themeIcon, new UIComponent());
      this.entityManager.addComponent(themeIcon, new PersistentUIComponent());
    }
  }

  private animate() {
    cancelAnimationFrame(this.frameRequest);
    this.frameRequest = requestAnimationFrame(() => this.animate());
    const now = performance.now();
    this.timeSystem.update(now);
    const deltaTime = this.timeSystem.deltaTime;

    const context: SystemContext = {
      deltaTime,
      unscaledDeltaTime: this.timeSystem.unscaledDeltaTime,
      ctx: this.ctx,
    };

    // The transition system should update even when the game is frozen
    this.transitionSystem?.update(context);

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
    // Filter out the transition system since it's already been updated
    for (const system of this.logicSystems.filter(
      (s) => !(s instanceof TransitionSystem)
    )) {
      system.update(context);
    }
    this.debugSystem?.update(context);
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
    this.transitionSystem?.draw(context);
    this.debugSystem?.draw(context);
  }
}

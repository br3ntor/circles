import { EventBus } from "./core/EventBus";
import {
  BoundingBoxComponent,
  ClickableComponent,
  ImageComponent,
  PositionComponent,
  UIComponent,
  PersistentUIComponent,
} from "./components";
import { EntityManager } from "./managers/EntityManager";
import { AssetManager } from "./managers/AssetManager";
import { LevelManager } from "./managers/LevelManager";
import { TimeSystem } from "./systems/TimeSystem";
import { ThemeSystem } from "./systems/ThemeSystem";
import { ScoreSystem } from "./systems/ScoreSystem";
import { InputSystem } from "./systems/InputSystem";
import { GameStateManager } from "./core/GameStateManager";
import { AudioSystem } from "./systems/AudioSystem";
import { ChangeStateEvent } from "./events/GameEvents";
import { ResizeEvent } from "./events/InputEvents";
import { TransitionSystem } from "./systems";
import { SystemManager } from "./managers/SystemManager";
import { SystemContext } from "./core/SystemContext";
import { GameContext } from "./core/GameContext";
import { LevelSetupSystem } from "./systems/LevelSetupSystem";
import { GameOverSystem } from "./systems/GameOverSystem";
import { TimerSystem } from "./systems/TimerSystem";
import { gameConfig } from "./config/game-config";
import { Vector2 } from "./lib/Vector2";

export class Game {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private eventBus = new EventBus();
  private entityManager = new EntityManager();
  private assetManager = new AssetManager();
  private timeSystem = new TimeSystem();
  private themeSystem = new ThemeSystem();
  private scoreSystem = new ScoreSystem();
  private audioSystem = new AudioSystem(this.eventBus, this.assetManager);
  private levelManager: LevelManager | undefined;
  private gameStateManager!: GameStateManager;
  private systemManager: SystemManager | undefined;

  private frameRequest: number;
  private isFrozen = false;

  private levelSetupSystem!: LevelSetupSystem;
  private gameOverSystem!: GameOverSystem;
  private timerSystem!: TimerSystem;

  constructor() {
    this.canvas = document.getElementById("canvas") as HTMLCanvasElement;
    this.ctx = this.canvas.getContext("2d")!;
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;
    this.themeSystem.setCanvas(this.canvas);
    this.themeSystem.setEventBus(this.eventBus);

    // Event listeners for input setup here
    new InputSystem(this.eventBus);

    this.eventBus.subscribe("resize", (event: ResizeEvent) => {
      this.canvas.width = event.width;
      this.canvas.height = event.height;

      this.systemManager?.collisionSystem?.resize(event.width, event.height);

      const currentState = this.gameStateManager.currentState;
      if (currentState) {
        currentState.onResize(event.width, event.height);
      }
    });

    this.frameRequest = 0;
    this.gameStateManager = new GameStateManager(
      this.eventBus,
      this,
      this.entityManager
    );
  }

  public getLevelManager(): LevelManager {
    return this.levelManager!;
  }

  public async init() {
    await this.loadAssets();
    // The GameContext will be created after assets are loaded
    // so that all managers are initialized.
    this.levelSetupSystem = new LevelSetupSystem(
      {
        canvas: this.canvas,
        ctx: this.ctx,
        entityManager: this.entityManager,
        eventBus: this.eventBus,
        assetManager: this.assetManager,
        audioSystem: this.audioSystem,
        themeSystem: this.themeSystem,
        scoreSystem: this.scoreSystem,
      } as any,
      this
    );
    this.gameOverSystem = new GameOverSystem({
      canvas: this.canvas,
      ctx: this.ctx,
      entityManager: this.entityManager,
      eventBus: this.eventBus,
      assetManager: this.assetManager,
      audioSystem: this.audioSystem,
      themeSystem: this.themeSystem,
      scoreSystem: this.scoreSystem,
    } as any);
    this.timerSystem = new TimerSystem({
      canvas: this.canvas,
      ctx: this.ctx,
      entityManager: this.entityManager,
      eventBus: this.eventBus,
      assetManager: this.assetManager,
      audioSystem: this.audioSystem,
      themeSystem: this.themeSystem,
      scoreSystem: this.scoreSystem,
    } as any);

    const gameContext = new GameContext(
      this.canvas,
      this.entityManager,
      this.eventBus,
      this.assetManager,
      this.audioSystem,
      this.themeSystem,
      this.scoreSystem,
      this.levelSetupSystem,
      this.gameOverSystem,
      this.timerSystem
    );
    this.levelManager = new LevelManager(gameContext);
    this.gameStateManager.initializeStates(this, gameContext);
    this.gameStateManager.subscribeLevelComplete();
    this.systemManager = new SystemManager(gameContext);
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

  /**
   * Destroys all entities that don't have PersistentUIComponent
   */
  public cleanup() {
    console.log("Cleaning up entities...");
    const entitiesToKeep = this.entityManager.queryEntities([
      PersistentUIComponent.name,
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
    const initialTheme = this.themeSystem.getCurrentTheme();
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
    this.systemManager?.transitionSystem?.update(context);

    this.gameStateManager.update(deltaTime, this.timeSystem.unscaledDeltaTime);

    if (!this.isFrozen) {
      this.update(deltaTime);
    } else {
      // console.log("its frozen");
    }
    this.draw();
  }

  private update(deltaTime: number) {
    const context: SystemContext = {
      deltaTime,
      unscaledDeltaTime: this.timeSystem.unscaledDeltaTime,
      ctx: this.ctx,
    };
    // Filter out systems that are updated elsewhere
    for (const system of this.systemManager?.logicSystems.filter(
      (s) => !(s instanceof TransitionSystem)
    ) ?? []) {
      system.update(context);
    }
    this.systemManager?.debugSystem?.update(context);
  }

  private draw() {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    const context: SystemContext = {
      deltaTime: this.timeSystem.deltaTime,
      unscaledDeltaTime: this.timeSystem.unscaledDeltaTime,
      ctx: this.ctx,
    };
    for (const system of this.systemManager?.renderSystems ?? []) {
      system.draw(context);
    }
    this.systemManager?.transitionSystem?.draw(context);
    this.systemManager?.debugSystem?.draw(context);
  }
}

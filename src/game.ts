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
import { TimeManager } from "./managers/TimeManager";
import { ThemeManager } from "./managers/ThemeManager";
import { ScoreCalculator } from "./lib/ScoreCalculator";
import { InputManager } from "./managers/InputManager";
import { GameStateManager } from "./core/GameStateManager";
import { AudioManager } from "./managers/AudioManager";
import { ChangeStateEvent } from "./events/GameEvents";
import { ResizeEvent } from "./events/InputEvents";
import { TransitionSystem, TimerSystem } from "./systems";
import { SystemManager } from "./managers/SystemManager";
import { SystemContext } from "./core/SystemContext";
import { GameContext } from "./core/GameContext";
import { gameConfig } from "./config/game-config";
import { Vector2 } from "./lib/Vector2";

export class Game {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private eventBus = new EventBus();
  private entityManager = new EntityManager();
  private assetManager = new AssetManager();
  private timeManager = new TimeManager();
  private themeManager = new ThemeManager();
  private scoreCalculator = new ScoreCalculator();
  private audioManager = new AudioManager(this.eventBus, this.assetManager);
  private levelManager!: LevelManager;
  private gameStateManager!: GameStateManager;
  private systemManager: SystemManager | undefined;

  private frameRequest: number;
  private isFrozen = false;

  constructor() {
    this.canvas = document.getElementById("canvas") as HTMLCanvasElement;
    this.ctx = this.canvas.getContext("2d")!;
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;
    this.themeManager.setCanvas(this.canvas);
    this.themeManager.setEventBus(this.eventBus);

    // Event listeners for input setup here
    new InputManager(this.eventBus);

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

  public getTimerSystem(): TimerSystem | undefined {
    return this.systemManager?.timerSystem;
  }

  public async init() {
    await this.loadAssets();

    const gameContext = new GameContext(
      this.canvas,
      this.entityManager,
      this.eventBus,
      this.assetManager,
      this.audioManager,
      this.themeManager,
      this.scoreCalculator,
      this.gameStateManager
    );
    this.levelManager = new LevelManager(gameContext, this);
    gameContext.levelManager = this.levelManager;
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
    this.audioManager.pauseMusic();
    this.eventBus.publish("changeState", new ChangeStateEvent("paused"));
  }

  // Freeze all systems except the transition system
  public freezeSimulation(stopAudio = false) {
    this.isFrozen = true;
    if (stopAudio) {
      this.audioManager.suspend();
    }
  }

  public unfreezeSimulation(resumeAudio = false) {
    this.isFrozen = false;
    if (resumeAudio) {
      this.audioManager.resume();
    }
    this.timeManager.reset();
  }

  private createPersistentEntities() {
    // Sound Icon
    const soundIcon = this.entityManager.createEntity();
    const soundIconConfig = gameConfig.ui.soundIcon;
    const initialTheme = this.themeManager.getCurrentTheme();
    const initialMuteState = this.audioManager.getMuted();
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
    this.timeManager.update(now);
    const deltaTime = this.timeManager.deltaTime;

    const context: SystemContext = {
      deltaTime,
      unscaledDeltaTime: this.timeManager.unscaledDeltaTime,
      ctx: this.ctx,
    };

    // The transition system should update even when the game is frozen
    this.systemManager?.transitionSystem?.update(context);

    this.gameStateManager.update(deltaTime, this.timeManager.unscaledDeltaTime);

    if (!this.isFrozen) {
      this.update(deltaTime);
    }
    this.draw();
  }

  private update(deltaTime: number) {
    const context: SystemContext = {
      deltaTime,
      unscaledDeltaTime: this.timeManager.unscaledDeltaTime,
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
      deltaTime: this.timeManager.deltaTime,
      unscaledDeltaTime: this.timeManager.unscaledDeltaTime,
      ctx: this.ctx,
    };
    for (const system of this.systemManager?.renderSystems ?? []) {
      system.draw(context);
    }
    this.systemManager?.transitionSystem?.draw(context);
    this.systemManager?.debugSystem?.draw(context);
    this.gameStateManager.draw(this.ctx);
  }
}

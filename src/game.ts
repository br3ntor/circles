import { EventBus } from "./core/EventBus";
import {
  BoundingBoxComponent,
  ClickableComponent,
  ImageComponent,
  PositionComponent,
  UIComponent,
  PersistentUIComponent,
} from "./components";
import { EntityManager } from "./core/EntityManager";
import { AssetManager } from "./managers/AssetManager";
import { createEntityFromConfig } from "./entity-factories/createEntity";
import { TimeSystem } from "./systems/TimeSystem";
import { ThemeSystem } from "./systems/ThemeSystem";
import { InputSystem } from "./systems/InputSystem";
import { GameStateSystem } from "./systems/GameStateSystem";
import { AudioSystem } from "./systems/AudioSystem";
import { levels } from "./config/ecs/level-configs";
import { ChangeStateEvent } from "./events/GameEvents";
import {
  ResizeEndEvent,
  ResizeEvent,
  ResizeStartEvent,
} from "./events/InputEvents";
import { PlayMusicEvent } from "./events/AudioEvents";
import { MainMenuState } from "./fsm/MainMenuState";
import { ALL_SYSTEMS } from "./systems";
import { System } from "./systems/System";
import { RenderSystem, UIRenderSystem } from "./systems";
import { SystemContext } from "./core/SystemContext";
import { gameConfig } from "./config/game-config";
import { Vector2 } from "./lib/Vector2";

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

    this.eventBus.subscribe("resize", (event: ResizeEvent) => {
      this.canvas.width = event.width;
      this.canvas.height = event.height;

      const currentState = this.gameStateSystem.currentState;
      if (currentState instanceof MainMenuState) {
        this.reloadLevel();
      } else {
        this.reset();
      }
    });

    this.eventBus.subscribe("resizeStart", () => {
      this.freezeSimulation();
    });

    this.eventBus.subscribe("resizeEnd", () => {
      this.unfreezeSimulation();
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
      } else {
        // @ts-ignore
        system = new SystemClass(
          this.entityManager,
          this.eventBus,
          this.canvas,
          this.assetManager
        );
      }

      if (system instanceof RenderSystem || system instanceof UIRenderSystem) {
        this.renderSystems.push(system);
      } else if (system) {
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
    this.audioSystem.suspend();
  }

  public unfreeze() {
    this.isFrozen = false;
    this.audioSystem.resume();
    this.timeSystem.reset();
  }

  public freezeSimulation() {
    this.isFrozen = true;
  }

  public unfreezeSimulation() {
    this.isFrozen = false;
    this.timeSystem.reset();
  }

  public reloadLevel() {
    const persistentEntities = this.entityManager.queryEntities([
      "PersistentUIComponent",
    ]);

    const newEntityManager = new EntityManager();

    for (const entity of persistentEntities) {
      const components = this.entityManager.getAllComponents(entity);
      if (components) {
        newEntityManager.createEntity(); // Creates a placeholder
        (newEntityManager as any).entities.set(entity, components);
      }
    }

    this.entityManager = newEntityManager;
    this.gameStateSystem.entityManager = newEntityManager;

    // Re-enter the current state to rebuild its specific UI
    const currentState = this.gameStateSystem.currentState;
    if (currentState) {
      currentState.exit();
      currentState.enter();
    }

    this.loadLevel(this.currentLevel);
  }

  private loadLevel(levelIndex: number) {
    this.currentLevel = levelIndex;
    const level = levels[levelIndex];
    if (level.music) {
      this.eventBus.publish("playMusic", new PlayMusicEvent(level.music));
    }
    for (const entityConfig of level.particles) {
      createEntityFromConfig(
        this.entityManager,
        this.assetManager,
        entityConfig
      );
    }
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

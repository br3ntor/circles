import { State } from "./State";
import { Game } from "../game";
import { ChangeStateEvent } from "../events/GameEvents";
import { ThemeChangedEvent } from "../events/ThemeEvents";
import { KeyDownEvent } from "../events/InputEvents";
import { Entity } from "../core/EntityManager";
import {
  ClickableComponent,
  PositionComponent,
  RenderComponent,
} from "../components";
import { TextComponent } from "../components/TextComponent";
import { gameConfig } from "../config/game-config";
import { Vector2 } from "../lib/Vector2";
import { levels } from "../config/ecs/level-configs";
import { createEntityFromConfig } from "../entity-factories/createEntity";
import { createGuardian } from "../entity-factories/createGuardian";
import { ThemeSystem } from "../systems/ThemeSystem";
import { WallComponent } from "../components/wall/WallComponent";

export class ReadyToStartState extends State {
  private player: Entity | null = null;
  private levelEntities: Entity[] = [];
  private particleEntities: Entity[] = [];
  private wallEntity: Entity | null = null;
  private readyToStartUiEntities: Entity[] = [];
  private textColor: string;

  constructor(game: Game) {
    super(game);
    this.textColor = ThemeSystem.getInstance().getThemeColors().primary;
  }

  public enter(previousStateName?: string | null): void {
    super.enter(previousStateName);
    this.game.freezeSimulation();
    this.eventBus.subscribe("keyDown", this.handleKeyDown);
    this.eventBus.subscribe("themeChanged", this.handleThemeChange);

    if (previousStateName !== "transition") {
      this.createLevelEntities();
    }
    this.createUIEntities();
  }

  public exit(nextState?: string): void {
    super.exit();
    this.game.unfreezeSimulation();
    this.eventBus.unsubscribe("keyDown", this.handleKeyDown);
    this.eventBus.unsubscribe("themeChanged", this.handleThemeChange);

    // Destroy the wall
    if (this.wallEntity) {
      this.entityManager.destroyEntity(this.wallEntity);
    }

    this.readyToStartUiEntities.forEach((entity) => {
      this.entityManager.destroyEntity(entity);
    });
    this.readyToStartUiEntities = [];

    if (nextState === "mainMenu") {
      this.levelEntities.forEach((entity) => {
        this.entityManager.destroyEntity(entity);
      });
      this.levelEntities = [];
    }
  }

  public update(deltaTime: number, time: number): void {}

  public onResize(width: number, height: number): void {
    // Clean up existing entities
    this.levelEntities.forEach((entity) => {
      this.entityManager.destroyEntity(entity);
    });
    this.levelEntities = [];

    this.particleEntities.forEach((entity) => {
      this.entityManager.destroyEntity(entity);
    });
    this.particleEntities = [];

    this.readyToStartUiEntities.forEach((entity) => {
      this.entityManager.destroyEntity(entity);
    });
    this.readyToStartUiEntities = [];

    // Re-create entities
    this.createLevelEntities();
    this.createUIEntities();
  }

  private handleKeyDown = (event: KeyDownEvent) => {
    if (event.key === " " || event.key === "Space") {
      this.startGame();
    } else if (event.key === "Escape") {
      this.eventBus.publish("changeState", new ChangeStateEvent("mainMenu"));
    }
  };

  private startGame = () => {
    this.eventBus.publish("changeState", new ChangeStateEvent("playing"));
  };

  private createLevelEntities(): void {
    const canvas = this.game.getCanvas();
    const { width, height } = canvas;

    const levelConfig = levels[this.game.currentLevel];

    const playerConfig = levelConfig.player;
    const player = createEntityFromConfig(
      this.entityManager,
      this.game.getAssetManager(),
      playerConfig,
      width,
      height
    );
    this.player = player;
    const clickable = this.entityManager.getComponent<ClickableComponent>(
      this.player,
      "ClickableComponent"
    );
    if (clickable) {
      clickable.onClick = this.startGame.bind(this);
    }
    this.levelEntities.push(this.player);

    const goalConfig = levelConfig.goal;
    const goal = createEntityFromConfig(
      this.entityManager,
      this.game.getAssetManager(),
      goalConfig,
      width,
      height
    );
    this.levelEntities.push(goal);

    // Creating guardians and adding them to local levelEntities
    const { count } = levelConfig.guardians;
    const spaceBetween = (Math.PI * 2) / count;
    for (let i = 0; i < count; i++) {
      const angle = i * spaceBetween;
      const goalRender = this.entityManager.getComponent(
        goal,
        "RenderComponent"
      ) as RenderComponent;
      // const initialDistance = goalRender.radius;
      const initialDistance = gameConfig.guardians.radius;
      const maxDistance = goalRender.radius + gameConfig.guardians.orbitRadius;
      const guardian = createGuardian(
        this.entityManager,
        goal,
        initialDistance,
        angle,
        maxDistance
      );
      this.levelEntities.push(guardian);
    }

    levelConfig.particles.forEach((entityConfig) => {
      const entity = createEntityFromConfig(
        this.entityManager,
        this.game.getAssetManager(),
        entityConfig,
        width,
        height
      );
      this.particleEntities.push(entity);
    });
  }

  private createUIEntities(): void {
    const canvas = this.game.getCanvas();

    this.wallEntity = this.entityManager.createEntity();
    this.entityManager.addComponent(this.wallEntity, new WallComponent());
    this.entityManager.addComponent(
      this.wallEntity,
      new PositionComponent(new Vector2(0, 0))
    );

    const startMessage = this.entityManager.createEntity();
    this.entityManager.addComponent(
      startMessage,
      new PositionComponent(new Vector2(canvas.width / 2, canvas.height - 200))
    );
    this.entityManager.addComponent(
      startMessage,
      new TextComponent(
        gameConfig.ui.startMessage,
        gameConfig.ui.startFont,
        this.textColor
      )
    );
    this.readyToStartUiEntities.push(startMessage);
  }

  private handleThemeChange = (event: ThemeChangedEvent) => {
    this.textColor = event.theme.primary;
    this.updateTextComponentColor();
  };

  private updateTextComponentColor(): void {
    this.readyToStartUiEntities.forEach((entity) => {
      const textComponent = this.entityManager.getComponent<TextComponent>(
        entity,
        "TextComponent"
      );
      if (textComponent) {
        textComponent.color = this.textColor;
      }
    });
  }
}

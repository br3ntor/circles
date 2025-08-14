import { State } from "./State";
import { Game } from "../game";
import { ChangeStateEvent } from "../events/GameEvents";
import { KeyDownEvent } from "../events/InputEvents";
import { Entity } from "../core/EntityManager";
import { ClickableComponent, PositionComponent } from "../components";
import { FrozenComponent } from "../components/FrozenComponent";
import { TextComponent } from "../components/TextComponent";
import { gameConfig } from "../config/game-config";
import { Vector2 } from "../lib/Vector2";
import { levels } from "../config/ecs/level-configs";
import { createEntityFromConfig } from "../entity-factories/createEntity";
import { WallComponent } from "../components/wall/WallComponent";

export class ReadyToStartState extends State {
  private player: Entity | null = null;
  private levelEntities: Entity[] = [];
  private wallEntity: Entity | null = null;
  private readyToStartUiEntities: Entity[] = [];

  constructor(game: Game) {
    super(game);
  }

  public enter(): void {
    super.enter();
    this.game.freezeSimulation();
    this.eventBus.subscribe("keyDown", this.handleKeyDown);
    this.createLevelEntities();
  }

  public exit(): void {
    super.exit();
    this.game.unfreezeSimulation();
    this.eventBus.unsubscribe("keyDown", this.handleKeyDown);

    // Destroy the wall
    if (this.wallEntity) {
      this.entityManager.destroyEntity(this.wallEntity);
    }

    this.readyToStartUiEntities.forEach((entity) => {
      this.entityManager.destroyEntity(entity);
    });
    this.readyToStartUiEntities = [];
  }

  public update(deltaTime: number, time: number): void {}

  public onResize(width: number, height: number): void {
    // Clean up existing entities
    this.levelEntities.forEach((entity) => {
      this.entityManager.destroyEntity(entity);
    });
    this.levelEntities = [];

    this.readyToStartUiEntities.forEach((entity) => {
      this.entityManager.destroyEntity(entity);
    });
    this.readyToStartUiEntities = [];

    // Re-create entities
    this.createLevelEntities();
  }

  private handleKeyDown = (event: KeyDownEvent) => {
    if (event.key === " " || event.key === "Space") {
      this.startGame();
    }
  };

  private startGame = () => {
    this.eventBus.publish("changeState", new ChangeStateEvent("playing"));
  };

  private createLevelEntities(): void {
    const canvas = this.game.getCanvas();
    const { width, height } = canvas;

    // Load level 1
    const levelConfig = levels[0];

    // Create Player
    const playerConfig = levelConfig.player(width, height);
    const player = createEntityFromConfig(
      this.entityManager,
      this.game.getAssetManager(),
      playerConfig
    );
    this.player = player;
    const clickable = this.entityManager.getComponent<ClickableComponent>(
      this.player,
      "ClickableComponent"
    );
    if (clickable) {
      clickable.onClick = this.startGame.bind(this);
    }
    this.entityManager.addComponent(this.player, new FrozenComponent());
    this.levelEntities.push(this.player);

    // Create Goal
    const goalConfig = levelConfig.goal(width, height);
    const goal = createEntityFromConfig(
      this.entityManager,
      this.game.getAssetManager(),
      goalConfig
    );
    this.entityManager.addComponent(goal, new FrozenComponent());
    this.levelEntities.push(goal);

    // Create Guardians
    const guardianConfigs = levelConfig.guardians(width, height);
    guardianConfigs.forEach((guardianConfig) => {
      const guardian = createEntityFromConfig(
        this.entityManager,
        this.game.getAssetManager(),
        guardianConfig
      );
      this.entityManager.addComponent(guardian, new FrozenComponent());
      this.levelEntities.push(guardian);
    });

    // Create Particles
    levelConfig.particles.forEach((entityConfig) => {
      const entity = createEntityFromConfig(
        this.entityManager,
        this.game.getAssetManager(),
        entityConfig
      );
      const position = this.entityManager.getComponent<PositionComponent>(
        entity,
        "PositionComponent"
      );
      if (position) {
        position.position.x = Math.random() * canvas.width;
        position.position.y = Math.random() * canvas.height;
      }
      this.entityManager.addComponent(entity, new FrozenComponent());
      this.levelEntities.push(entity);
    });

    // Create Wall
    this.wallEntity = this.entityManager.createEntity();
    this.entityManager.addComponent(this.wallEntity, new WallComponent());
    this.entityManager.addComponent(
      this.wallEntity,
      new PositionComponent(new Vector2(0, 0))
    );

    // Start Message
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
        "#FFFFFF"
      )
    );
    this.readyToStartUiEntities.push(startMessage);
  }
}

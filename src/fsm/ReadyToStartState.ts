import { State } from "./State";
import { Game } from "../game";
import { ChangeStateEvent } from "../events/GameEvents";
import { KeyDownEvent } from "../events/InputEvents";
import { Entity } from "../core/EntityManager";
import { ClickableComponent, PositionComponent } from "../components";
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

    const canvas = this.game.getCanvas();

    // Load level 1
    const levelConfig = levels[0];

    // Create Player
    const player = createEntityFromConfig(
      this.entityManager,
      this.game.getAssetManager(),
      levelConfig.player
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

    // Create Goal
    const goal = createEntityFromConfig(
      this.entityManager,
      this.game.getAssetManager(),
      levelConfig.goal
    );
    this.levelEntities.push(goal);

    // Create Guardians
    levelConfig.guardians.forEach((guardianConfig) => {
      const guardian = createEntityFromConfig(
        this.entityManager,
        this.game.getAssetManager(),
        guardianConfig
      );
      this.levelEntities.push(guardian);
    });

    // Create Particles
    levelConfig.particles.forEach((entityConfig) => {
      const entity = createEntityFromConfig(
        this.entityManager,
        this.game.getAssetManager(),
        entityConfig
      );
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

  private handleKeyDown = (event: KeyDownEvent) => {
    if (event.key === " " || event.key === "Space") {
      this.startGame();
    }
  };

  private startGame = () => {
    this.eventBus.publish("changeState", new ChangeStateEvent("playing"));
  };
}

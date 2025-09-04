import { State } from "./State";
import { Game } from "../game";
import { IGameContext } from "../core/GameContext";
import { ChangeStateEvent } from "../events/GameEvents";
import { KeyDownEvent, ClickEvent } from "../events/InputEvents";
import { Entity } from "../managers/EntityManager";
import { Vector2 } from "../lib/Vector2";
import { PositionComponent } from "../components";
import { FadeComponent } from "../components/FadeComponent";
import { CollisionIndicatorComponent } from "../components/CollisionIndicatorComponent";
import { FrozenComponent } from "../components/FrozenComponent";
import { TextComponent } from "../components/TextComponent";
import { gameConfig } from "../config/game-config";

export class GameOverState extends State {
  private gameOverUiEntities: Entity[] = [];
  private collidedEntity: Entity | null = null;
  private canRestart = false;

  constructor(game: Game, context: IGameContext, collidedEntity: Entity) {
    super(game, context);
    this.collidedEntity = collidedEntity;
  }

  public enter(previousStateName?: string | null): void {
    super.enter(previousStateName);
    this.eventBus.subscribe("keyDown", this.handleKeyDown);
    this.eventBus.subscribe("click", this.handleClick);

    this.game.freezeSimulation();

    // Freeze all entities
    const entities = this.entityManager.queryEntities(["PositionComponent"]);
    for (const entity of entities) {
      if (!this.entityManager.hasComponent(entity, "FrozenComponent")) {
        this.entityManager.addComponent(entity, new FrozenComponent());
      }
    }

    if (this.collidedEntity) {
      this.entityManager.addComponent(
        this.collidedEntity,
        new CollisionIndicatorComponent()
      );
    }

    const canvas = this.context.canvas;

    // "YOU DIED" text
    const gameOverText = this.entityManager.createEntity();
    this.entityManager.addComponent(
      gameOverText,
      new PositionComponent(new Vector2(canvas.width / 2, canvas.height / 2))
    );
    this.entityManager.addComponent(
      gameOverText,
      new TextComponent(
        "YOU DIED",
        gameConfig.ui.gameOverFont,
        `rgba(255, 0, 0, 0)`
      )
    );
    this.gameOverUiEntities.push(gameOverText);

    // "Click to restart" text
    const restartText = this.entityManager.createEntity();
    this.entityManager.addComponent(
      restartText,
      new PositionComponent(
        new Vector2(canvas.width / 2, canvas.height / 2 + 70)
      )
    );
    this.entityManager.addComponent(
      restartText,
      new TextComponent(
        "Click to restart",
        gameConfig.ui.restartFont,
        `rgba(255, 255, 255, 0)`
      )
    );
    this.gameOverUiEntities.push(restartText);

    const fadeEntity = this.entityManager.createEntity();
    this.entityManager.addComponent(
      fadeEntity,
      new FadeComponent(
        3,
        "out",
        () => {
          this.canRestart = true;
          const restartTextComponent =
            this.entityManager.getComponent<TextComponent>(
              this.gameOverUiEntities[1],
              "TextComponent"
            );
          if (restartTextComponent) {
            restartTextComponent.color = `rgba(255, 255, 255, 1)`;
          }
        },
        true
      )
    );
    this.gameOverUiEntities.push(fadeEntity);
  }

  public exit(): void {
    super.exit();
    this.eventBus.unsubscribe("keyDown", this.handleKeyDown);
    this.eventBus.unsubscribe("click", this.handleClick);
    this.gameOverUiEntities.forEach((entity) => {
      this.entityManager.destroyEntity(entity);
    });
    this.gameOverUiEntities = [];
  }

  public update(deltaTime: number, time: number): void {
    const fadeEntity = this.gameOverUiEntities[2];
    if (!fadeEntity) return;
    const fadeComponent = this.entityManager.getComponent<FadeComponent>(
      fadeEntity,
      "FadeComponent"
    );
    if (!fadeComponent) return;

    const gameOverTextComponent =
      this.entityManager.getComponent<TextComponent>(
        this.gameOverUiEntities[0],
        "TextComponent"
      );
    if (gameOverTextComponent) {
      gameOverTextComponent.color = `rgba(255, 0, 0, ${fadeComponent.alpha})`;
    }
  }

  private handleKeyDown = (event: KeyDownEvent) => {
    this.restartGame();
  };

  private handleClick = (event: ClickEvent) => {
    this.restartGame();
  };

  private restartGame(): void {
    if (this.canRestart) {
      if (this.collidedEntity) {
        this.entityManager.removeComponent(
          this.collidedEntity,
          "CollisionIndicatorComponent"
        );
      }
      this.game.cleanup();
      this.eventBus.publish("changeState", new ChangeStateEvent("mainMenu"));
    }
  }
}

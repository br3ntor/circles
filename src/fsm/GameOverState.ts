import { State } from "./State";
import { Game } from "../game";
import { EventBus } from "../systems/EventBus";
import { ChangeStateEvent } from "../events/GameEvents";
import { KeyDownEvent, ClickEvent } from "../events/InputEvents";
import { EntityManager, Entity } from "../systems/EntityManager";
import { Vector2 } from "../lib/Vector2";
import { PositionComponent } from "../components/PositionComponent";
import { TextComponent } from "../components/TextComponent";
import { gameConfig } from "../config/game-config";

export class GameOverState extends State {
  private fadeAlpha = 0;
  private uiEntities: Entity[] = [];

  constructor(
    game: Game,
    private eventBus: EventBus,
    private entityManager: EntityManager,
    collidedEntity: Entity,
    collisionPosition: Vector2
  ) {
    super(game);
  }

  public enter(): void {
    this.eventBus.subscribe("keyDown", this.handleKeyDown);
    this.eventBus.subscribe("click", this.handleClick);

    const canvas = this.game.getCanvas();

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
    this.uiEntities.push(gameOverText);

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
    this.uiEntities.push(restartText);
  }

  public exit(): void {
    this.eventBus.unsubscribe("keyDown", this.handleKeyDown);
    this.eventBus.unsubscribe("click", this.handleClick);
    this.uiEntities.forEach((entity) => {
      this.entityManager.destroyEntity(entity);
    });
    this.uiEntities = [];
  }

  public update(deltaTime: number, time: number): void {
    const canvas = this.game.getCanvas();
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = `rgba(0, 0, 0, ${this.fadeAlpha * 0.5})`; // Fade out the game world
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    if (this.fadeAlpha < 1) {
      this.fadeAlpha += 0.01; // A simple fade-in speed
      this.fadeAlpha = Math.min(this.fadeAlpha, 1);
    }

    const gameOverTextComponent =
      this.entityManager.getComponent<TextComponent>(
        this.uiEntities[0],
        "TextComponent"
      );
    if (gameOverTextComponent) {
      gameOverTextComponent.color = `rgba(255, 0, 0, ${this.fadeAlpha})`;
    }

    if (this.fadeAlpha >= 0.8) {
      const restartTextComponent =
        this.entityManager.getComponent<TextComponent>(
          this.uiEntities[1],
          "TextComponent"
        );
      if (restartTextComponent) {
        restartTextComponent.color = `rgba(255, 255, 255, 1)`;
      }
    }
  }

  private handleKeyDown = (event: KeyDownEvent) => {
    this.restartGame();
  };

  private handleClick = (event: ClickEvent) => {
    this.restartGame();
  };

  private restartGame(): void {
    if (this.fadeAlpha >= 0.8) {
      this.eventBus.publish("changeState", new ChangeStateEvent("mainMenu"));
    }
  }
}

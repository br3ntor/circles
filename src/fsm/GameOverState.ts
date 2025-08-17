import { State } from "./State";
import { Game } from "../game";
import { ChangeStateEvent } from "../events/GameEvents";
import { KeyDownEvent, ClickEvent } from "../events/InputEvents";
import { Entity } from "../core/EntityManager";
import { Vector2 } from "../lib/Vector2";
import { PositionComponent, RenderComponent } from "../components";
import { FrozenComponent } from "../components/FrozenComponent";
import { TextComponent } from "../components/TextComponent";
import { gameConfig } from "../config/game-config";

export class GameOverState extends State {
  private fadeAlpha = 0;
  private gameOverUiEntities: Entity[] = [];
  private collidedEntity: Entity | null = null;

  constructor(game: Game, collidedEntity: Entity) {
    super(game);
    this.collidedEntity = collidedEntity;
  }

  public enter(): void {
    super.enter();
    this.eventBus.subscribe("keyDown", this.handleKeyDown);
    this.eventBus.subscribe("click", this.handleClick);

    // Freeze all entities
    const entities = this.entityManager.queryEntities(["PositionComponent"]);
    for (const entity of entities) {
      if (!this.entityManager.hasComponent(entity, "FrozenComponent")) {
        this.entityManager.addComponent(entity, new FrozenComponent());
      }
    }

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
    const canvas = this.game.getCanvas();
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = `rgba(0, 0, 0, ${this.fadeAlpha * 0.5})`; // Fade out the game world
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    if (this.collidedEntity) {
      const pos = this.entityManager.getComponent<PositionComponent>(
        this.collidedEntity,
        "PositionComponent"
      );
      const render = this.entityManager.getComponent<RenderComponent>(
        this.collidedEntity,
        "RenderComponent"
      );

      if (pos && render) {
        ctx.beginPath();
        ctx.arc(
          pos.position.x,
          pos.position.y,
          render.radius + 5,
          0,
          Math.PI * 2
        );
        ctx.strokeStyle = "red";
        ctx.lineWidth = 3;
        ctx.stroke();
      }
    }

    if (this.fadeAlpha < 1) {
      this.fadeAlpha += 0.01; // A simple fade-in speed
      this.fadeAlpha = Math.min(this.fadeAlpha, 1);
    }

    const gameOverTextComponent =
      this.entityManager.getComponent<TextComponent>(
        this.gameOverUiEntities[0],
        "TextComponent"
      );
    if (gameOverTextComponent) {
      gameOverTextComponent.color = `rgba(255, 0, 0, ${this.fadeAlpha})`;
    }

    if (this.fadeAlpha >= 0.8) {
      const restartTextComponent =
        this.entityManager.getComponent<TextComponent>(
          this.gameOverUiEntities[1],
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

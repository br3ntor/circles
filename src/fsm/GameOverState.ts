import { State } from "./State";
import { Game } from "../game";
import { IGameContext } from "../core/GameContext";
import { ChangeStateEvent } from "../events/GameEvents";
import { KeyDownEvent, ClickEvent } from "../events/InputEvents";
import { Entity } from "../managers/EntityManager";
import { gameConfig } from "../config/game-config";
import { PositionComponent } from "../components/core/PositionComponent";
import { TextComponent } from "../components/TextComponent";
import { CollisionIndicatorComponent } from "../components/CollisionIndicatorComponent";
import { Vector2 } from "../lib/Vector2";

export class GameOverState extends State {
  private gameOverTextEntity: Entity | null = null;
  private restartTextEntity: Entity | null = null;
  private collidedEntity: Entity | null = null;
  private canRestart = false;
  private _fadeAlpha = 0;
  private fadeDuration = 3;
  private fadeProgress = 0;

  constructor(game: Game, context: IGameContext, collidedEntity: Entity) {
    super(game, context);
    this.collidedEntity = collidedEntity;
  }

  public get fadeAlpha(): number {
    return this._fadeAlpha;
  }

  public enter(previousStateName?: string | null): void {
    super.enter(previousStateName);
    this.eventBus.subscribe("keyDown", this.handleKeyDown);
    this.eventBus.subscribe("click", this.handleClick);

    this.game.freezeSimulation();

    this.canRestart = false;
    this._fadeAlpha = 0;
    this.fadeProgress = 0;

    if (this.collidedEntity) {
      this.entityManager.addComponent(
        this.collidedEntity,
        new CollisionIndicatorComponent()
      );
    }

    // "YOU DIED" text
    this.gameOverTextEntity = this.entityManager.createEntity();
    this.entityManager.addComponent(
      this.gameOverTextEntity,
      new PositionComponent(
        new Vector2(this.context.canvas.width / 2, this.context.canvas.height / 2)
      )
    );
    this.entityManager.addComponent(
      this.gameOverTextEntity,
      new TextComponent(
        "YOU DIED",
        gameConfig.ui.gameOverFont,
        `rgba(255, 0, 0, 0)`
      )
    );

    // "Click to restart" text
    this.restartTextEntity = this.entityManager.createEntity();
    this.entityManager.addComponent(
      this.restartTextEntity,
      new PositionComponent(
        new Vector2(this.context.canvas.width / 2, this.context.canvas.height / 2 + 70)
      )
    );
    this.entityManager.addComponent(
      this.restartTextEntity,
      new TextComponent(
        "Click to restart",
        gameConfig.ui.restartFont,
        `rgba(255, 255, 255, 0)`
      )
    );
  }

  public exit(): void {
    super.exit();
    this.eventBus.unsubscribe("keyDown", this.handleKeyDown);
    this.eventBus.unsubscribe("click", this.handleClick);

    if (this.collidedEntity) {
      this.entityManager.removeComponent(
        this.collidedEntity,
        CollisionIndicatorComponent.name
      );
      this.collidedEntity = null;
    }
    if (this.gameOverTextEntity) {
      this.entityManager.destroyEntity(this.gameOverTextEntity);
      this.gameOverTextEntity = null;
    }
    if (this.restartTextEntity) {
      this.entityManager.destroyEntity(this.restartTextEntity);
      this.restartTextEntity = null;
    }
    this.canRestart = false;
    this._fadeAlpha = 0;
    this.fadeProgress = 0;
  }

  public update(deltaTime: number, _time: number): void {
    if (!this.gameOverTextEntity) return;

    this.fadeProgress += deltaTime;
    this._fadeAlpha = Math.min(this.fadeProgress / this.fadeDuration, 1);

    const gameOverTextComponent =
      this.entityManager.getComponent<TextComponent>(
        this.gameOverTextEntity,
        TextComponent.name
      );
    if (gameOverTextComponent) {
      gameOverTextComponent.color = `rgba(255, 0, 0, ${this._fadeAlpha})`;
    }

    if (this._fadeAlpha >= 1 && !this.canRestart) {
      this.canRestart = true;
      const restartTextComponent =
        this.entityManager.getComponent<TextComponent>(
          this.restartTextEntity!,
          TextComponent.name
        );
      if (restartTextComponent) {
        restartTextComponent.color = `rgba(255, 255, 255, 1)`;
      }
    }
  }

  private handleKeyDown = (_event: KeyDownEvent) => {
    this.restartGame();
  };

  private handleClick = (_event: ClickEvent) => {
    this.restartGame();
  };

  private restartGame(): void {
    if (this.canRestart) {
      this.game.cleanup();
      this.eventBus.publish("changeState", new ChangeStateEvent("mainMenu"));
    }
  }
}

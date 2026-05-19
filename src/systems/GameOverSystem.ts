import { EntityManager, Entity } from "../managers/EntityManager";
import { IGameContext } from "../core/GameContext";
import { gameConfig } from "../config/game-config";
import { PositionComponent } from "../components/core/PositionComponent";
import { TextComponent } from "../components/TextComponent";
import { CollisionIndicatorComponent } from "../components/CollisionIndicatorComponent";
import { Vector2 } from "../lib/Vector2";

export class GameOverSystem {
  private entityManager: EntityManager;
  private canvas: HTMLCanvasElement;

  private gameOverTextEntity: Entity | null = null;
  private restartTextEntity: Entity | null = null;
  private collidedEntity: Entity | null = null;
  private canRestart = false;
  private fadeAlpha = 0;
  private fadeDuration = 3000;
  private fadeProgress = 0;

  constructor(context: IGameContext) {
    this.entityManager = context.entityManager;
    this.canvas = context.canvas;
  }

  public show(collidedEntity: Entity | null): void {
    this.collidedEntity = collidedEntity;
    this.canRestart = false;
    this.fadeAlpha = 0;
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
      new PositionComponent(new Vector2(this.canvas.width / 2, this.canvas.height / 2))
    );
    this.entityManager.addComponent(
      this.gameOverTextEntity,
      new TextComponent("YOU DIED", gameConfig.ui.gameOverFont, `rgba(255, 0, 0, 0)`)
    );

    // "Click to restart" text
    this.restartTextEntity = this.entityManager.createEntity();
    this.entityManager.addComponent(
      this.restartTextEntity,
      new PositionComponent(new Vector2(this.canvas.width / 2, this.canvas.height / 2 + 70))
    );
    this.entityManager.addComponent(
      this.restartTextEntity,
      new TextComponent("Click to restart", gameConfig.ui.restartFont, `rgba(255, 255, 255, 0)`)
    );
  }

  public hide(): void {
    if (this.collidedEntity) {
      this.entityManager.removeComponent(
        this.collidedEntity,
        "CollisionIndicatorComponent"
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
    this.fadeAlpha = 0;
    this.fadeProgress = 0;
  }

  public update(deltaTime: number): void {
    if (!this.gameOverTextEntity) return;

    this.fadeProgress += deltaTime;
    this.fadeAlpha = Math.min(this.fadeProgress / this.fadeDuration, 1);

    const gameOverTextComponent = this.entityManager.getComponent<TextComponent>(
      this.gameOverTextEntity,
      "TextComponent"
    );
    if (gameOverTextComponent) {
      gameOverTextComponent.color = `rgba(255, 0, 0, ${this.fadeAlpha})`;
    }

    if (this.fadeAlpha >= 1 && !this.canRestart) {
      this.canRestart = true;
      const restartTextComponent = this.entityManager.getComponent<TextComponent>(
        this.restartTextEntity!,
        "TextComponent"
      );
      if (restartTextComponent) {
        restartTextComponent.color = `rgba(255, 255, 255, 1)`;
      }
    }
  }

  public getCanRestart(): boolean {
    return this.canRestart;
  }

  public getFadeAlpha(): number {
    return this.fadeAlpha;
  }
}

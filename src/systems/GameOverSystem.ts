import { EntityManager, Entity } from "../managers/EntityManager";
import { IGameContext } from "../core/GameContext";
import { gameConfig } from "../config/game-config";
import { PositionComponent } from "../components/core/PositionComponent";
import { TextComponent } from "../components/TextComponent";
import { FadeComponent } from "../components/FadeComponent";
import { CollisionIndicatorComponent } from "../components/CollisionIndicatorComponent";
import { Vector2 } from "../lib/Vector2";

export class GameOverSystem {
  private entityManager: EntityManager;
  private canvas: HTMLCanvasElement;

  private gameOverTextEntity: Entity | null = null;
  private restartTextEntity: Entity | null = null;
  private fadeEntity: Entity | null = null;
  private collidedEntity: Entity | null = null;
  private canRestart = false;

  constructor(context: IGameContext) {
    this.entityManager = context.entityManager;
    this.canvas = context.canvas;
  }

  public show(collidedEntity: Entity | null): void {
    this.collidedEntity = collidedEntity;
    this.canRestart = false;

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

    const fadeEntity = this.entityManager.createEntity();
    this.entityManager.addComponent(
      fadeEntity,
      new FadeComponent(
        3,
        "out",
        () => {
          this.canRestart = true;
          const restartTextComponent = this.entityManager.getComponent<TextComponent>(
            this.restartTextEntity!,
            "TextComponent"
          );
          if (restartTextComponent) {
            restartTextComponent.color = `rgba(255, 255, 255, 1)`;
          }
        },
        true
      )
    );
    this.fadeEntity = fadeEntity;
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
    if (this.fadeEntity) {
      this.entityManager.destroyEntity(this.fadeEntity);
      this.fadeEntity = null;
    }
    this.canRestart = false;
  }

  public update(): void {
    if (!this.fadeEntity || !this.gameOverTextEntity) return;

    const fadeComponent = this.entityManager.getComponent<FadeComponent>(
      this.fadeEntity,
      "FadeComponent"
    );
    if (!fadeComponent) return;

    const gameOverTextComponent = this.entityManager.getComponent<TextComponent>(
      this.gameOverTextEntity,
      "TextComponent"
    );
    if (gameOverTextComponent) {
      gameOverTextComponent.color = `rgba(255, 0, 0, ${fadeComponent.alpha})`;
    }
  }

  public getCanRestart(): boolean {
    return this.canRestart;
  }
}

import { EntityManager, Entity } from "../managers/EntityManager";
import { IGameContext } from "../core/GameContext";
import { gameConfig } from "../config/game-config";
import { PositionComponent } from "../components/core/PositionComponent";
import { TextComponent } from "../components/TextComponent";
import { Vector2 } from "../lib/Vector2";

export class TimerSystem {
  private entityManager: EntityManager;

  private timerEntity: Entity | null = null;

  constructor(context: IGameContext) {
    this.entityManager = context.entityManager;
  }

  public start(canvasWidth: number): Entity {
    this.timerEntity = this.entityManager.createEntity();
    this.entityManager.addComponent(
      this.timerEntity,
      new PositionComponent(new Vector2(canvasWidth - 20, 60))
    );
    this.entityManager.addComponent(
      this.timerEntity,
      new TextComponent("00:00:00", gameConfig.ui.timerFont, "#FFFFFF", "right")
    );
    return this.timerEntity;
  }

  public stop(entity: Entity): void {
    this.entityManager.destroyEntity(entity);
    this.timerEntity = null;
  }

  public update(entity: Entity, elapsedSeconds: number): void {
    const formattedTime = this.formatTime(elapsedSeconds);
    const textComponent = this.entityManager.getComponent<TextComponent>(
      entity,
      "TextComponent"
    );
    if (textComponent) {
      textComponent.text = formattedTime;
    }
  }

  private formatTime(timeInSeconds: number): string {
    const minutes = Math.floor(timeInSeconds / 60)
      .toString()
      .padStart(2, "0");
    const seconds = Math.floor(timeInSeconds % 60)
      .toString()
      .padStart(2, "0");
    const milliseconds = Math.floor((timeInSeconds * 100) % 100)
      .toString()
      .padStart(2, "0");
    return `${minutes}:${seconds}:${milliseconds}`;
  }
}

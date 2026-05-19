import { State } from "./State";
import { IGameContext } from "../core/GameContext";
import { Game } from "../game";
import { ChangeStateEvent } from "../events/GameEvents";
import { PlayMusicEvent } from "../events/AudioEvents";
import { CollisionEvent } from "../events/CollisionEvents";
import { Entity } from "../managers/EntityManager";
import { Vector2 } from "../lib/Vector2";
import { Timer } from "../lib/Timer";
import { gameConfig } from "../config/game-config";
import { PositionComponent } from "../components/core/PositionComponent";
import { TextComponent } from "../components/TextComponent";

export class PlayingState extends State {
  private timer!: Timer;
  private timerEntity!: Entity;

  constructor(game: Game, context: IGameContext) {
    super(game, context);
  }

  public enter(previousStateName?: string | null): void {
    super.enter(previousStateName);
    this.eventBus.publish("playMusic", new PlayMusicEvent("level1"));
    this.eventBus.subscribe("collision", this.handleCollision);

    this.timer = new Timer();
    this.timerEntity = this.entityManager.createEntity();
    this.entityManager.addComponent(
      this.timerEntity,
      new PositionComponent(
        new Vector2(this.context.canvas.width - 20, 60)
      )
    );
    this.entityManager.addComponent(
      this.timerEntity,
      new TextComponent(
        "00:00:00",
        gameConfig.ui.timerFont,
        "#FFFFFF",
        "right"
      )
    );
  }

  public exit(): void {
    super.exit();
    this.eventBus.unsubscribe("collision", this.handleCollision);
    this.entityManager.destroyEntity(this.timerEntity);
  }

  public update(_deltaTime: number, _time: number): void {
    const elapsedTime = this.timer.getElapsedTime();
    const formattedTime = this.formatTime(elapsedTime);
    const textComponent = this.entityManager.getComponent<TextComponent>(
      this.timerEntity,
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

  private handleCollision = (event: CollisionEvent) => {
    const { entityA, entityB } = event;

    const isPlayerA = this.entityManager.hasComponent(
      entityA,
      "PlayerTagComponent"
    );
    const isPlayerB = this.entityManager.hasComponent(
      entityB,
      "PlayerTagComponent"
    );

    if (isPlayerA || isPlayerB) {
      const other = isPlayerA ? entityB : entityA;
      this.eventBus.publish("playSound", { name: "player-death" });
      this.context.scoreSystem.setTotalTime(this.timer.getElapsedTime());
      this.eventBus.publish(
        "changeState",
        new ChangeStateEvent("gameOver", {
          collidedEntity: other,
          collisionPosition: new Vector2(),
        })
      );
    }
  };
}

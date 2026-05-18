import { State } from "./State";
import { IGameContext } from "../core/GameContext";
import { Game } from "../game";
import { ChangeStateEvent } from "../events/GameEvents";
import { PlayMusicEvent } from "../events/AudioEvents";
import { CollisionEvent } from "../events/CollisionEvents";
import { Entity } from "../managers/EntityManager";
import { Vector2 } from "../lib/Vector2";
import { Timer } from "../lib/Timer";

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
    this.timerEntity = this.context.timerSystem.start(this.context.canvas.width);
  }

  public exit(): void {
    super.exit();
    this.eventBus.unsubscribe("collision", this.handleCollision);
    this.context.timerSystem.stop(this.timerEntity);
  }

  public update(deltaTime: number, time: number): void {
    const elapsedTime = this.timer.getElapsedTime();
    this.context.timerSystem.update(this.timerEntity, elapsedTime);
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

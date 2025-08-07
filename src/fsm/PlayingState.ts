import { State } from "./State";
import { Game } from "../game";
import { EventBus } from "../systems/EventBus";
import { ChangeStateEvent } from "../events/GameEvents";
import { PlayMusicEvent } from "../events/AudioEvents";
import { CollisionEvent } from "../events/CollisionEvents";
import { EntityManager } from "../systems/EntityManager";
import { Vector2 } from "../lib/Vector2";

export class PlayingState extends State {
  constructor(
    game: Game,
    private eventBus: EventBus,
    private entityManager: EntityManager
  ) {
    super(game);
  }

  public enter(): void {
    this.eventBus.publish("playMusic", new PlayMusicEvent("level1"));
    this.eventBus.subscribe("collision", this.handleCollision);
  }

  public exit(): void {
    this.eventBus.unsubscribe("collision", this.handleCollision);
  }

  public update(deltaTime: number, time: number): void {
    //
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
      this.eventBus.publish(
        "changeState",
        new ChangeStateEvent("gameOver", {
          collidedObject: other,
          collisionPosition: new Vector2(),
        })
      );
    }
  };
}

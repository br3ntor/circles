import { IGameContext } from "../core/GameContext";
import { System } from "./System";
import { CollisionEvent } from "../events/CollisionEvents";
import { ChangeStateEvent } from "../events/GameEvents";
import { SystemContext } from "../core/SystemContext";

export class PlayerCollisionSystem extends System {
  constructor(context: IGameContext) {
    super(context);
    this.eventBus.subscribe("collision-start", this.handleCollisionStart);
  }

  private handleCollisionStart = (event: CollisionEvent) => {
    const { entityA, entityB } = event;

    const isPlayerA = this.entityManager.hasComponent(
      entityA,
      "PlayerTagComponent"
    );
    const isParticleA = this.entityManager.hasComponent(
      entityA,
      "ParticleComponent"
    );

    const isPlayerB = this.entityManager.hasComponent(
      entityB,
      "PlayerTagComponent"
    );
    const isParticleB = this.entityManager.hasComponent(
      entityB,
      "ParticleComponent"
    );

    if ((isPlayerA && isParticleB) || (isPlayerB && isParticleA)) {
      const particle = isParticleA ? entityA : entityB;
      this.eventBus.publish(
        "changeState",
        new ChangeStateEvent("gameOver", { collidedEntity: particle })
      );
    }
  };

  public update(context: SystemContext): void {
    // This system only listens for events, so no update logic is needed.
  }
}

import { IGameContext } from "../core/GameContext";
import { System } from "./System";
import { CollisionEvent } from "../events/CollisionEvents";
import { ChangeStateEvent } from "../events/GameEvents";
import { PlayerTagComponent } from "../components/PlayerTagComponent";
import { ParticleComponent } from "../components/ParticleComponent";

export class PlayerCollisionSystem extends System {
  constructor(context: IGameContext) {
    super(context);
    this.eventBus.subscribe("collision-start", this.handleCollisionStart);
  }

  private handleCollisionStart = (event: CollisionEvent) => {
    const { entityA, entityB } = event;

    const isPlayerA = this.entityManager.hasComponent(
      entityA,
      PlayerTagComponent.name
    );
    const isParticleA = this.entityManager.hasComponent(
      entityA,
      ParticleComponent.name
    );

    const isPlayerB = this.entityManager.hasComponent(
      entityB,
      PlayerTagComponent.name
    );
    const isParticleB = this.entityManager.hasComponent(
      entityB,
      ParticleComponent.name
    );

    if ((isPlayerA && isParticleB) || (isPlayerB && isParticleA)) {
      const particle = isParticleA ? entityA : entityB;
      this.eventBus.publish("playSound", { name: "playerDeath" });
      this.eventBus.publish(
        "changeState",
        new ChangeStateEvent("gameOver", { collidedEntity: particle })
      );
    }
  };

  public dispose(): void {
    this.eventBus.unsubscribe("collision-start", this.handleCollisionStart);
  }
}

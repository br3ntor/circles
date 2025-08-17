import { EntityManager, Entity } from "../core/EntityManager";
import { EventBus } from "../core/EventBus";
import { System } from "./System";
import { CollisionEvent } from "../events/CollisionEvents";
import { ChangeStateEvent } from "../events/GameEvents";
import { PlayerTagComponent } from "../components/PlayerTagComponent";
import { ParticleComponent } from "../components/ParticleComponent";
import { SystemContext } from "../core/SystemContext";
import { AssetManager } from "../managers/AssetManager";

export class PlayerCollisionSystem extends System {
  constructor(
    entityManager: EntityManager,
    eventBus: EventBus,
    canvas: HTMLCanvasElement,
    assetManager: AssetManager
  ) {
    super(entityManager, eventBus, canvas, assetManager);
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

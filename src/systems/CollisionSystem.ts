import { EntityManager } from "./EntityManager";
import { EventBus } from "./EventBus";
import { PositionComponent } from "../components/PositionComponent";
import { CollisionComponent } from "../components/CollisionComponent";
import { CollisionEvent } from "../events/CollisionEvents";

export class CollisionSystem {
  constructor(
    private entityManager: EntityManager,
    private eventBus: EventBus
  ) {}

  public update(): void {
    const entities = this.entityManager.queryEntities([
      "PositionComponent",
      "CollisionComponent",
    ]);

    for (let i = 0; i < entities.length; i++) {
      for (let j = i + 1; j < entities.length; j++) {
        const entityA = entities[i];
        const entityB = entities[j];

        const posA = this.entityManager.getComponent<PositionComponent>(
          entityA,
          "PositionComponent"
        );
        const colA = this.entityManager.getComponent<CollisionComponent>(
          entityA,
          "CollisionComponent"
        );
        const posB = this.entityManager.getComponent<PositionComponent>(
          entityB,
          "PositionComponent"
        );
        const colB = this.entityManager.getComponent<CollisionComponent>(
          entityB,
          "CollisionComponent"
        );

        if (posA && colA && posB && colB) {
          const dx = posA.position.x - posB.position.x;
          const dy = posA.position.y - posB.position.y;
          const distance = Math.sqrt(dx * dx + dy * dy);

          if (distance < colA.radius + colB.radius) {
            this.eventBus.publish(
              "collision",
              new CollisionEvent(entityA, entityB)
            );
          }
        }
      }
    }
  }
}

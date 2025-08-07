import { EntityManager } from "./EntityManager";
import { PositionComponent } from "../components/PositionComponent";
import { VelocityComponent } from "../components/VelocityComponent";

export class MovementSystem {
  constructor(private entityManager: EntityManager) {}

  public update(deltaTime: number): void {
    const entities = this.entityManager.queryEntities([
      "PositionComponent",
      "VelocityComponent",
    ]);

    for (const entity of entities) {
      const positionComponent =
        this.entityManager.getComponent<PositionComponent>(
          entity,
          "PositionComponent"
        );
      const velocityComponent =
        this.entityManager.getComponent<VelocityComponent>(
          entity,
          "VelocityComponent"
        );

      if (positionComponent && velocityComponent) {
        positionComponent.position.x +=
          velocityComponent.velocity.x * deltaTime;
        positionComponent.position.y +=
          velocityComponent.velocity.y * deltaTime;
      }
    }
  }
}

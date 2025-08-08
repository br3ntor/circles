import { EmitterComponent } from "../components/EmitterComponent";
import { PositionComponent } from "../components/PositionComponent";
import { EntityManager } from "./EntityManager";
import { createEntityFromConfig } from "../entity-factories/createEntity";

export class EmitterSystem {
  constructor(private entityManager: EntityManager) {}

  public update(deltaTime: number): void {
    const entities = this.entityManager.queryEntities([
      "EmitterComponent",
      "PositionComponent",
    ]);

    for (const entity of entities) {
      const emitter = this.entityManager.getComponent<EmitterComponent>(
        entity,
        "EmitterComponent"
      );
      const position = this.entityManager.getComponent<PositionComponent>(
        entity,
        "PositionComponent"
      );

      if (emitter && position) {
        emitter.timeSinceLastEmission += deltaTime;
        const emissionInterval = 1 / emitter.emissionRate;

        if (emitter.timeSinceLastEmission >= emissionInterval) {
          const particle = createEntityFromConfig(
            this.entityManager,
            emitter.particleEntity
          );
          const particlePosition =
            this.entityManager.getComponent<PositionComponent>(
              particle,
              "PositionComponent"
            );
          if (particlePosition) {
            particlePosition.position.x = position.position.x;
            particlePosition.position.y = position.position.y;
          }
          emitter.timeSinceLastEmission = 0;
        }
      }
    }
  }
}

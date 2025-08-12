import { EmitterComponent, PositionComponent } from "../components";
import { EntityManager } from "./EntityManager";
import { createEntityFromConfig } from "../entity-factories/createEntity";
import { System } from "./System";
import { SystemContext } from "./SystemContext";
import { EventBus } from "./EventBus";

export class EmitterSystem extends System {
  constructor(
    entityManager: EntityManager,
    eventBus: EventBus,
    canvas: HTMLCanvasElement
  ) {
    super(entityManager, eventBus, canvas);
  }

  public update(context: SystemContext): void {
    const { deltaTime } = context;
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

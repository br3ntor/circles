import { EntityManager } from "../EntityManager";
import { PositionComponent, VelocityComponent } from "../../components";
import { System } from "../System";
import { SystemContext } from "../SystemContext";
import { EventBus } from "../EventBus";

export class MovementSystem extends System {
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

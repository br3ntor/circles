import { EntityManager } from "../../core/EntityManager";
import { PositionComponent, VelocityComponent } from "../../components";
import { System } from "../System";
import { SystemContext } from "../../core/SystemContext";
import { EventBus } from "../../core/EventBus";
import { AssetManager } from "../../managers/AssetManager";

export class MovementSystem extends System {
  constructor(
    entityManager: EntityManager,
    eventBus: EventBus,
    canvas: HTMLCanvasElement,
    assetManager: AssetManager
  ) {
    super(entityManager, eventBus, canvas, assetManager);
  }

  public update(context: SystemContext): void {
    const { deltaTime } = context;
    const entities = this.entityManager.queryEntities([
      "PositionComponent",
      "VelocityComponent",
    ]);

    for (const entity of entities) {
      if (this.entityManager.hasComponent(entity, "FrozenComponent")) {
        continue;
      }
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

import {
  PlayerTagComponent,
  PositionComponent,
  VelocityComponent,
} from "../components";
import { EventBus } from "../core/EventBus";
import { MouseMoveEvent } from "../events/InputEvents";
import { EntityManager } from "../core/EntityManager";
import { Vector2 } from "../lib/Vector2";
import { System } from "./System";
import { SystemContext } from "../core/SystemContext";
import { AssetManager } from "../managers/AssetManager";

export class PlayerMovementSystem extends System {
  private mousePosition: Vector2 = new Vector2(0, 0);

  constructor(
    entityManager: EntityManager,
    eventBus: EventBus,
    canvas: HTMLCanvasElement,
    assetManager: AssetManager
  ) {
    super(entityManager, eventBus, canvas, assetManager);

    this.eventBus.subscribe("mouseMove", this.handleMouseMove.bind(this));
  }

  handleMouseMove(event: MouseMoveEvent): void {
    this.mousePosition.x = event.x;
    this.mousePosition.y = event.y;
  }

  update(context: SystemContext): void {
    const entities = this.entityManager.queryEntities([
      PlayerTagComponent.name,
      PositionComponent.name,
      VelocityComponent.name,
    ]);

    for (const entity of entities) {
      const positionComponent =
        this.entityManager.getComponent<PositionComponent>(
          entity,
          PositionComponent.name
        );
      const velocityComponent =
        this.entityManager.getComponent<VelocityComponent>(
          entity,
          VelocityComponent.name
        );

      if (positionComponent && velocityComponent) {
        const target = this.mousePosition;
        const direction = target.add(positionComponent.position.multiply(-1));

        if (direction.magnitude() <= 2) {
          velocityComponent.velocity = new Vector2(0, 0);
          continue;
        }

        const normalizedDirection = direction.normalize();
        velocityComponent.velocity = normalizedDirection.multiply(100); // speed
      }
    }
  }
}

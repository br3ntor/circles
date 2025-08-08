import { PositionComponent } from "../components/PositionComponent";
import { FollowMouseComponent } from "../components/FollowMouseComponent";
import { EventBus } from "./EventBus";
import { MouseMoveEvent } from "../events/InputEvents";
import { EntityManager } from "./EntityManager";
import { Vector2 } from "../lib/Vector2";

export class FollowMouseSystem {
  private mousePosition: Vector2 = new Vector2(0, 0);
  private entityManager: EntityManager;
  private eventBus: EventBus;

  constructor(entityManager: EntityManager, eventBus: EventBus) {
    this.entityManager = entityManager;
    this.eventBus = eventBus;

    this.eventBus.subscribe("mouseMove", this.handleMouseMove.bind(this));
  }

  handleMouseMove(event: MouseMoveEvent): void {
    this.mousePosition.x = event.x;
    this.mousePosition.y = event.y;
  }

  update(deltaTime: number): void {
    const entities = this.entityManager.queryEntities([
      FollowMouseComponent.name,
    ]);

    for (const entity of entities) {
      const positionComponent =
        this.entityManager.getComponent<PositionComponent>(
          entity,
          PositionComponent.name
        );
      if (positionComponent) {
        positionComponent.position.x = this.mousePosition.x;
        positionComponent.position.y = this.mousePosition.y;
      }
    }
  }
}

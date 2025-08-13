import { AssetManager } from "../managers/AssetManager";
import { PositionComponent, FollowMouseComponent } from "../components";
import { EventBus } from "../core/EventBus";
import { MouseMoveEvent } from "../events/InputEvents";
import { EntityManager } from "../core/EntityManager";
import { Vector2 } from "../lib/Vector2";
import { System } from "./System";
import { SystemContext } from "../core/SystemContext";

export class FollowMouseSystem extends System {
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

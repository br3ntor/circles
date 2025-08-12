import { EntityManager } from "../EntityManager";
import { PositionComponent } from "../../components";
import { System } from "../System";
import { SystemContext } from "../SystemContext";
import { EventBus } from "../EventBus";

export class WallSeamlessWrapSystem extends System {
  constructor(
    entityManager: EntityManager,
    eventBus: EventBus,
    canvas: HTMLCanvasElement
  ) {
    super(entityManager, eventBus, canvas);
  }

  public update(context: SystemContext): void {
    const entities = this.entityManager.queryEntities([
      "PositionComponent",
      "WallSeamlessWrapComponent",
    ]);

    for (const entity of entities) {
      const position = this.entityManager.getComponent<PositionComponent>(
        entity,
        "PositionComponent"
      );

      if (position) {
        this.handleSeamless(position);
      }
    }
  }

  private handleSeamless(position: PositionComponent): void {
    const { x, y } = position.position;
    const { width, height } = this.canvas;

    if (x > width) {
      position.position.x = 0;
    } else if (x < 0) {
      position.position.x = width;
    }

    if (y > height) {
      position.position.y = 0;
    } else if (y < 0) {
      position.position.y = height;
    }
  }
}

import { EntityManager } from "../../core/EntityManager";
import { PositionComponent, RenderComponent } from "../../components";
import { System } from "../System";
import { SystemContext } from "../../core/SystemContext";
import { EventBus } from "../../core/EventBus";
import { AssetManager } from "../../managers/AssetManager";

export class WallWrapSystem extends System {
  constructor(
    entityManager: EntityManager,
    eventBus: EventBus,
    canvas: HTMLCanvasElement,
    assetManager: AssetManager
  ) {
    super(entityManager, eventBus, canvas, assetManager);
  }

  public update(context: SystemContext): void {
    const entities = this.entityManager.queryEntities([
      "PositionComponent",
      "WallWrapComponent",
      "RenderComponent",
    ]);

    for (const entity of entities) {
      const position = this.entityManager.getComponent<PositionComponent>(
        entity,
        "PositionComponent"
      );
      const render = this.entityManager.getComponent<RenderComponent>(
        entity,
        "RenderComponent"
      );

      if (position && render) {
        this.handleTeleport(position, render.radius);
      }
    }
  }

  private handleTeleport(position: PositionComponent, radius: number): void {
    const { x, y } = position.position;
    const { width, height } = this.canvas;

    if (x - radius > width) {
      position.position.x = -radius;
    } else if (x + radius < 0) {
      position.position.x = width + radius;
    }

    if (y - radius > height) {
      position.position.y = -radius;
    } else if (y + radius < 0) {
      position.position.y = height + radius;
    }
  }
}

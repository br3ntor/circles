import { EntityManager } from "../../core/EntityManager";
import {
  PositionComponent,
  VelocityComponent,
  RenderComponent,
} from "../../components";
import { System } from "../System";
import { SystemContext } from "../../core/SystemContext";
import { EventBus } from "../../core/EventBus";
import { AssetManager } from "../../managers/AssetManager";

export class WallBounceSystem extends System {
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
      "VelocityComponent",
      "WallBounceComponent",
      "RenderComponent",
    ]);

    for (const entity of entities) {
      const position = this.entityManager.getComponent<PositionComponent>(
        entity,
        "PositionComponent"
      );
      const velocity = this.entityManager.getComponent<VelocityComponent>(
        entity,
        "VelocityComponent"
      );
      const render = this.entityManager.getComponent<RenderComponent>(
        entity,
        "RenderComponent"
      );

      if (position && velocity && render) {
        this.handleWallCollision(position, velocity, render.radius);
      }
    }
  }

  private handleWallCollision(
    position: PositionComponent,
    velocity: VelocityComponent,
    radius: number
  ): void {
    if (position.position.x - radius < 0) {
      velocity.velocity.x *= -1;
      position.position.x = radius;
    }
    if (position.position.x + radius > this.canvas.width) {
      velocity.velocity.x *= -1;
      position.position.x = this.canvas.width - radius;
    }
    if (position.position.y - radius < 0) {
      velocity.velocity.y *= -1;
      position.position.y = radius;
    }
    if (position.position.y + radius > this.canvas.height) {
      velocity.velocity.y *= -1;
      position.position.y = this.canvas.height - radius;
    }
  }
}

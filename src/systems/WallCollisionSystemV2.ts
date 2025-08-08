import { EntityManager } from "./EntityManager";
import { PositionComponent } from "../components/PositionComponent";
import { VelocityComponent } from "../components/VelocityComponent";
import { RenderComponent } from "../components/RenderComponent";
import { WallCollisionComponent } from "../components/WallCollisionComponent";
import { WallBehaviorMode } from "../config/ecs/types";

export class WallCollisionSystemV2 {
  constructor(
    private entityManager: EntityManager,
    private canvas: HTMLCanvasElement
  ) {}

  public update(): void {
    const entities = this.entityManager.queryEntities([
      "PositionComponent",
      "VelocityComponent",
      "WallCollisionComponent",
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
      const wallCollision =
        this.entityManager.getComponent<WallCollisionComponent>(
          entity,
          "WallCollisionComponent"
        );
      const render = this.entityManager.getComponent<RenderComponent>(
        entity,
        "RenderComponent"
      );

      if (position && velocity && wallCollision && render) {
        this.handleWallBehavior(
          wallCollision,
          position,
          velocity,
          render.radius
        );
      }
    }
  }

  private handleWallBehavior(
    wallCollision: WallCollisionComponent,
    position: PositionComponent,
    velocity: VelocityComponent,
    radius: number
  ): void {
    switch (wallCollision.mode) {
      case "collide":
        this.handleWallCollision(position, velocity, radius);
        break;
      case "teleport":
        this.handleTeleport(position, radius);
        break;
      case "seamless":
        this.handleSeamless(position);
        break;
      // Note: "wander" is not included as it's a more complex behavior
      // that might be better suited for its own dedicated system in the future.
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

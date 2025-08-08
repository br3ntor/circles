import { EntityManager } from "./EntityManager";
import { PositionComponent } from "../components/PositionComponent";
import { VelocityComponent } from "../components/VelocityComponent";
import { BehaviorComponent } from "../components/BehaviorComponent";
import { RenderComponent } from "../components/RenderComponent";
import { WallBehaviorMode } from "../config/ecs/types";

export class WallCollisionSystem {
  constructor(
    private entityManager: EntityManager,
    private canvas: HTMLCanvasElement
  ) {}

  public update(): void {
    const entities = this.entityManager.queryEntities([
      "PositionComponent",
      "VelocityComponent",
      "BehaviorComponent",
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
      const behavior = this.entityManager.getComponent<BehaviorComponent>(
        entity,
        "BehaviorComponent"
      );
      const render = this.entityManager.getComponent<RenderComponent>(
        entity,
        "RenderComponent"
      );

      if (position && velocity && behavior && render) {
        const wallBehavior = behavior.behaviors.find((b) => b.type === "wall");
        if (wallBehavior && wallBehavior.type === "wall") {
          this.handleWallBehavior(
            wallBehavior,
            position,
            velocity,
            render.radius
          );
        }
      }
    }
  }

  private handleWallBehavior(
    wallBehavior: { mode: WallBehaviorMode; wanderOffset?: number },
    position: PositionComponent,
    velocity: VelocityComponent,
    radius: number
  ): void {
    switch (wallBehavior.mode) {
      case "collide":
        this.handleWallCollision(position, velocity, radius);
        break;
      case "teleport":
        this.handleTeleport(position, radius);
        break;
      case "seamless":
        this.handleSeamless(position);
        break;
      case "wander":
        this.handleWander(position, radius, wallBehavior.wanderOffset);
        break;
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

  private handleWander(
    position: PositionComponent,
    radius: number,
    wanderOffset: number = 50
  ): void {
    const { x, y } = position.position;
    const { width, height } = this.canvas;

    if (x - radius > width + wanderOffset) {
      position.position.x = -wanderOffset - radius;
    } else if (x + radius < -wanderOffset) {
      position.position.x = width + wanderOffset + radius;
    }

    if (y - radius > height + wanderOffset) {
      position.position.y = -wanderOffset - radius;
    } else if (y + radius < -wanderOffset) {
      position.position.y = height + wanderOffset + radius;
    }
  }
}

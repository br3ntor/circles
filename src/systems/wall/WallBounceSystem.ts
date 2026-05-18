import { IGameContext } from "../../core/GameContext";
import {
  PositionComponent,
  VelocityComponent,
  RenderComponent,
  WallBounceComponent,
} from "../../components";
import { System } from "../System";
import { SystemContext } from "../../core/SystemContext";

export class WallBounceSystem extends System {
  constructor(context: IGameContext) {
    super(context);
  }

  public update(context: SystemContext): void {
    const entities = this.entityManager.queryEntities([
      PositionComponent.name,
      VelocityComponent.name,
      WallBounceComponent.name,
      RenderComponent.name,
    ]);

    for (const entity of entities) {
      const position = this.entityManager.getComponent<PositionComponent>(
        entity,
        PositionComponent.name
      );
      const velocity = this.entityManager.getComponent<VelocityComponent>(
        entity,
        VelocityComponent.name
      );
      const render = this.entityManager.getComponent<RenderComponent>(
        entity,
        RenderComponent.name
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

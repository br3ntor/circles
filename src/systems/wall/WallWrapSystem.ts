import { IGameContext } from "../../core/GameContext";
import { PositionComponent, RenderComponent, WallWrapComponent } from "../../components";
import { System } from "../System";
import { SystemContext } from "../../core/SystemContext";

export class WallWrapSystem extends System {
  constructor(context: IGameContext) {
    super(context);
  }

  public update(context: SystemContext): void {
    const entities = this.entityManager.queryEntities([
      PositionComponent.name,
      WallWrapComponent.name,
      RenderComponent.name,
    ]);

    for (const entity of entities) {
      const position = this.entityManager.getComponent<PositionComponent>(
        entity,
        PositionComponent.name
      );
      const render = this.entityManager.getComponent<RenderComponent>(
        entity,
        RenderComponent.name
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

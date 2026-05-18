import { IGameContext } from "../../core/GameContext";
import { PositionComponent, WallSeamlessWrapComponent } from "../../components";
import { System } from "../System";
import { SystemContext } from "../../core/SystemContext";

export class WallSeamlessWrapSystem extends System {
  constructor(context: IGameContext) {
    super(context);
  }

  public update(context: SystemContext): void {
    const entities = this.entityManager.queryEntities([
      PositionComponent.name,
      WallSeamlessWrapComponent.name,
    ]);

    for (const entity of entities) {
      const position = this.entityManager.getComponent<PositionComponent>(
        entity,
        PositionComponent.name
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

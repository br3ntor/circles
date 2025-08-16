import {
  ConstrainToBoundsComponent,
  PositionComponent,
  RenderComponent,
} from "../components";
import { System } from "./System";
import { SystemContext } from "../core/SystemContext";

export class ConstrainToBoundsSystem extends System {
  update(context: SystemContext): void {
    const entities = this.entityManager.queryEntities([
      ConstrainToBoundsComponent.name,
      PositionComponent.name,
      RenderComponent.name,
    ]);

    for (const entity of entities) {
      const positionComponent =
        this.entityManager.getComponent<PositionComponent>(
          entity,
          PositionComponent.name
        );
      const renderComponent = this.entityManager.getComponent<RenderComponent>(
        entity,
        RenderComponent.name
      );

      if (positionComponent && renderComponent) {
        const { position } = positionComponent;
        const { radius } = renderComponent;
        const { width, height } = this.canvas;

        const buffer = 1;
        position.x = Math.max(
          radius + buffer,
          Math.min(width - radius - buffer, position.x)
        );
        position.y = Math.max(
          radius + buffer,
          Math.min(height - radius - buffer, position.y)
        );
      }
    }
  }
}

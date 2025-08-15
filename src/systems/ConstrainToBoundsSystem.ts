import {
  ConstrainToBoundsComponent,
  PositionComponent,
  RenderComponent,
} from "../components";
import { EntityManager } from "../core/EntityManager";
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

        position.x = Math.max(radius + 1, Math.min(width - radius, position.x));
        position.y = Math.max(
          radius + 1,
          Math.min(height - radius, position.y)
        );
      }
    }
  }
}

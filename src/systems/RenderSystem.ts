import { EntityManager } from "./EntityManager";
import { PositionComponent } from "../components/PositionComponent";
import { RenderComponent } from "../components/RenderComponent";

export class RenderSystem {
  constructor(
    private entityManager: EntityManager,
    private context: CanvasRenderingContext2D
  ) {}

  public update(): void {
    const entities = this.entityManager.queryEntities([
      "PositionComponent",
      "RenderComponent",
    ]);

    for (const entity of entities) {
      const positionComponent =
        this.entityManager.getComponent<PositionComponent>(
          entity,
          "PositionComponent"
        );
      const renderComponent = this.entityManager.getComponent<RenderComponent>(
        entity,
        "RenderComponent"
      );

      if (positionComponent && renderComponent && renderComponent.isVisible) {
        this.context.save();
        this.context.globalAlpha = renderComponent.opacity;

        this.context.beginPath();
        this.context.arc(
          positionComponent.position.x,
          positionComponent.position.y,
          renderComponent.radius,
          0,
          Math.PI * 2,
          false
        );

        if (renderComponent.fillOpacity && renderComponent.fillOpacity > 0) {
          this.context.save();
          this.context.globalAlpha = renderComponent.fillOpacity;
          this.context.fillStyle = renderComponent.color;
          this.context.fill();
          this.context.restore();
        }

        this.context.lineWidth = 2;
        this.context.strokeStyle = renderComponent.color;
        this.context.stroke();

        this.context.closePath();
        this.context.restore();
      }
    }
  }
}

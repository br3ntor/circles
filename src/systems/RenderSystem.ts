import { EntityManager } from "./EntityManager";
import { PositionComponent } from "../components/PositionComponent";
import { RenderComponent } from "../components/RenderComponent";
import { BoundingBoxComponent } from "../components/BoundingBoxComponent";
import { gameConfig } from "../config/game-config";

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

    if (gameConfig.debug.showBoundingBoxes) {
      const clickableEntities = this.entityManager.queryEntities([
        "PositionComponent",
        "BoundingBoxComponent",
      ]);

      for (const entity of clickableEntities) {
        const positionComponent =
          this.entityManager.getComponent<PositionComponent>(
            entity,
            "PositionComponent"
          );
        const boundingBoxComponent =
          this.entityManager.getComponent<BoundingBoxComponent>(
            entity,
            "BoundingBoxComponent"
          );

        if (positionComponent && boundingBoxComponent) {
          this.context.save();
          this.context.strokeStyle = "red";
          this.context.lineWidth = 1;
          this.context.strokeRect(
            positionComponent.position.x - boundingBoxComponent.width / 2,
            positionComponent.position.y - boundingBoxComponent.height / 2,
            boundingBoxComponent.width,
            boundingBoxComponent.height
          );
          this.context.restore();
        }
      }
    }
  }
}

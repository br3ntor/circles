import { EntityManager } from "../../core/EntityManager";
import {
  PositionComponent,
  RenderComponent,
  BoundingBoxComponent,
} from "../../components";
import { gameConfig } from "../../config/game-config";
import { System } from "../System";
import { SystemContext } from "../../core/SystemContext";
import { EventBus } from "../../core/EventBus";
import { AssetManager } from "../../managers/AssetManager";

export class RenderSystem extends System {
  constructor(
    entityManager: EntityManager,
    eventBus: EventBus,
    canvas: HTMLCanvasElement,
    assetManager: AssetManager
  ) {
    super(entityManager, eventBus, canvas, assetManager);
  }

  public draw(context: SystemContext): void {
    const { ctx } = context;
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
        ctx.save();
        ctx.globalAlpha = renderComponent.opacity;

        ctx.beginPath();
        ctx.arc(
          positionComponent.position.x,
          positionComponent.position.y,
          renderComponent.radius,
          0,
          Math.PI * 2,
          false
        );

        if (renderComponent.fillOpacity && renderComponent.fillOpacity > 0) {
          ctx.save();
          ctx.globalAlpha = renderComponent.fillOpacity;
          ctx.fillStyle = renderComponent.color;
          ctx.fill();
          ctx.restore();
        }

        ctx.lineWidth = 2;
        ctx.strokeStyle = renderComponent.color;
        ctx.stroke();

        ctx.closePath();
        ctx.restore();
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
          ctx.save();
          ctx.strokeStyle = "red";
          ctx.lineWidth = 1;
          ctx.strokeRect(
            positionComponent.position.x - boundingBoxComponent.width / 2,
            positionComponent.position.y - boundingBoxComponent.height / 2,
            boundingBoxComponent.width,
            boundingBoxComponent.height
          );
          ctx.restore();
        }
      }
    }
  }
}

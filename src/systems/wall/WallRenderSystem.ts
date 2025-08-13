import { PositionComponent } from "../../components/core/PositionComponent";
import { WallComponent } from "../../components/wall/WallComponent";
import { SystemContext } from "../../core/SystemContext";
import { RenderSystem } from "../core/RenderSystem";

export class WallRenderSystem extends RenderSystem {
  public draw(context: SystemContext): void {
    const entities = this.entityManager.queryEntities([WallComponent.name]);
    if (entities.length === 0) {
      return;
    }
    const ctx = this.canvas.getContext("2d");
    if (!ctx) return;

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(100, 0);
    ctx.lineTo(100, this.canvas.height);
    for (const entity of this.entityManager.queryEntities([
      WallComponent.name,
    ])) {
      const position = this.entityManager.getComponent<PositionComponent>(
        entity,
        PositionComponent.name
      );
      if (!position) {
        continue;
      }
    }
    ctx.lineWidth = 10;
    ctx.strokeStyle = "#DEDEDE"; // Replace with theme color
    ctx.stroke();
    ctx.closePath();
    ctx.restore();
  }
}

import { EntityManager } from "./EntityManager";
import { PositionComponent } from "../components/PositionComponent";
import { TextComponent } from "../components/TextComponent";

export class UIRenderSystem {
  constructor(
    private entityManager: EntityManager,
    private context: CanvasRenderingContext2D
  ) {}

  public update(): void {
    const entities = this.entityManager.queryEntities([
      "PositionComponent",
      "TextComponent",
    ]);

    for (const entity of entities) {
      const positionComponent =
        this.entityManager.getComponent<PositionComponent>(
          entity,
          "PositionComponent"
        );
      const textComponent = this.entityManager.getComponent<TextComponent>(
        entity,
        "TextComponent"
      );

      if (positionComponent && textComponent) {
        this.context.save();
        this.context.fillStyle = textComponent.color;
        this.context.font = textComponent.font;
        this.context.textAlign = textComponent.alignment;

        if (textComponent.shadowColor) {
          this.context.shadowColor = textComponent.shadowColor;
        }
        if (textComponent.shadowBlur) {
          this.context.shadowBlur = textComponent.shadowBlur;
        }
        if (textComponent.shadowOffsetX) {
          this.context.shadowOffsetX = textComponent.shadowOffsetX;
        }
        if (textComponent.shadowOffsetY) {
          this.context.shadowOffsetY = textComponent.shadowOffsetY;
        }

        this.context.textBaseline = "middle";
        this.context.fillText(
          textComponent.text,
          positionComponent.position.x,
          positionComponent.position.y
        );
        this.context.textBaseline = "alphabetic";
        this.context.restore();
      }
    }
  }
}

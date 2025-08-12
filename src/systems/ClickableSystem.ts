import { EntityManager } from "./EntityManager";
import {
  ClickableComponent,
  BoundingBoxComponent,
  PositionComponent,
  TextComponent,
} from "../components";
import { EventBus } from "./EventBus";
import { MouseMoveEvent, ClickEvent } from "../events/InputEvents";
import { Vector2 } from "../lib/Vector2";
import { System } from "./System";

import { SystemContext } from "./SystemContext";

export class ClickableSystem extends System {
  private mousePosition: Vector2 = new Vector2(0, 0);
  private isMouseDown = false;

  constructor(
    entityManager: EntityManager,
    eventBus: EventBus,
    canvas: HTMLCanvasElement
  ) {
    super(entityManager, eventBus, canvas);
    this.eventBus.subscribe("mouseMove", this.handleMouseMove.bind(this));
    this.eventBus.subscribe("click", this.handleMouseClick.bind(this));
  }

  private handleMouseMove(event: MouseMoveEvent) {
    this.mousePosition.x = event.x;
    this.mousePosition.y = event.y;
  }

  private handleMouseClick(event: ClickEvent) {
    this.isMouseDown = true;
  }

  update(context: SystemContext) {
    const entities = this.entityManager.queryEntities([
      "ClickableComponent",
      "BoundingBoxComponent",
      "PositionComponent",
      "TextComponent",
    ]);

    for (const entity of entities) {
      const clickable = this.entityManager.getComponent<ClickableComponent>(
        entity,
        "ClickableComponent"
      );
      const boundingBox = this.entityManager.getComponent<BoundingBoxComponent>(
        entity,
        "BoundingBoxComponent"
      );
      const position = this.entityManager.getComponent<PositionComponent>(
        entity,
        "PositionComponent"
      );
      const text = this.entityManager.getComponent<TextComponent>(
        entity,
        "TextComponent"
      );

      if (!clickable || !boundingBox || !position || !text) {
        continue;
      }

      const isHovered = this.isMouseOver(position, boundingBox, text);

      if (isHovered && !clickable.isHovered) {
        clickable.isHovered = true;
        if (clickable.onMouseEnter) {
          clickable.onMouseEnter();
        }
      } else if (!isHovered && clickable.isHovered) {
        clickable.isHovered = false;
        if (clickable.onMouseLeave) {
          clickable.onMouseLeave();
        }
      }

      if (isHovered && this.isMouseDown) {
        clickable.onClick();
      }
    }

    // Reset mouse down state after processing all entities
    this.isMouseDown = false;
  }

  private isMouseOver(
    position: PositionComponent,
    boundingBox: BoundingBoxComponent,
    text: TextComponent
  ): boolean {
    let x = position.position.x;
    if (text.alignment === "center") {
      x -= boundingBox.width / 2;
    }
    return (
      this.mousePosition.x >= x &&
      this.mousePosition.x <= x + boundingBox.width &&
      this.mousePosition.y >= position.position.y - boundingBox.height / 2 &&
      this.mousePosition.y <= position.position.y + boundingBox.height / 2
    );
  }
}

import { EntityManager } from "./EntityManager";
import {
  ClickableComponent,
  BoundingBoxComponent,
  PositionComponent,
} from "../components";
import { EventBus } from "./EventBus";
import { ClickEvent } from "../events/InputEvents";
import { System } from "./System";

export class ClickableSystem extends System {
  constructor(
    entityManager: EntityManager,
    eventBus: EventBus,
    canvas: HTMLCanvasElement
  ) {
    super(entityManager, eventBus, canvas);
    console.log("whatups?");
    this.eventBus.subscribe("click", this.handleMouseClick.bind(this));
  }

  private handleMouseClick(event: ClickEvent) {
    console.log("Clicked");
    const clickableEntities = this.entityManager.queryEntities([
      "PositionComponent",
      "BoundingBoxComponent",
      "ClickableComponent",
    ]);

    for (const entity of clickableEntities) {
      const position = this.entityManager.getComponent<PositionComponent>(
        entity,
        "PositionComponent"
      )!.position;
      const boundingBox = this.entityManager.getComponent<BoundingBoxComponent>(
        entity,
        "BoundingBoxComponent"
      )!;
      const clickable = this.entityManager.getComponent<ClickableComponent>(
        entity,
        "ClickableComponent"
      )!;

      const boundingBoxLeft = position.x - boundingBox.width / 2;
      const boundingBoxRight = position.x + boundingBox.width / 2;
      const boundingBoxTop = position.y - boundingBox.height / 2;
      const boundingBoxBottom = position.y + boundingBox.height / 2;

      if (
        event.x > boundingBoxLeft &&
        event.x < boundingBoxRight &&
        event.y > boundingBoxTop &&
        event.y < boundingBoxBottom
      ) {
        clickable.onClick();
        return; // Stop after the first clicked entity
      }
    }
  }
}

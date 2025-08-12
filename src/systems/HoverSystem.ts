import {
  BoundingBoxComponent,
  HoveredComponent,
  PositionComponent,
  TextComponent,
} from "../components";
import { MouseMoveEvent } from "../events/InputEvents";
import { Entity, EntityManager } from "./EntityManager";
import { EventBus } from "./EventBus";
import { System } from "./System";

export class HoverSystem extends System {
  private lastHoveredEntity: Entity | null = null;

  constructor(
    entityManager: EntityManager,
    eventBus: EventBus,
    canvas: HTMLCanvasElement
  ) {
    super(entityManager, eventBus, canvas);
    this.eventBus.subscribe("mouseMove", this.handleMouseMove.bind(this));
  }

  private handleMouseMove(event: MouseMoveEvent): void {
    const entities = this.entityManager.queryEntities([
      "ClickableComponent",
      "BoundingBoxComponent",
      "PositionComponent",
      "TextComponent",
    ]);

    let currentlyHoveredEntity: Entity | null = null;

    for (const entity of entities) {
      const position = this.entityManager.getComponent<PositionComponent>(
        entity,
        "PositionComponent"
      )!;
      const boundingBox = this.entityManager.getComponent<BoundingBoxComponent>(
        entity,
        "BoundingBoxComponent"
      )!;
      const text = this.entityManager.getComponent<TextComponent>(
        entity,
        "TextComponent"
      )!;

      if (this.isMouseOver(event, position, boundingBox, text)) {
        currentlyHoveredEntity = entity;
        break; // Assume only one entity can be hovered at a time
      }
    }

    // Handle state changes
    if (this.lastHoveredEntity !== currentlyHoveredEntity) {
      // Remove hover component from the last hovered entity
      if (this.lastHoveredEntity) {
        this.entityManager.removeComponent(
          this.lastHoveredEntity,
          "HoveredComponent"
        );
      }

      // Add hover component to the new hovered entity
      if (currentlyHoveredEntity) {
        this.entityManager.addComponent(
          currentlyHoveredEntity,
          new HoveredComponent()
        );
      }

      this.lastHoveredEntity = currentlyHoveredEntity;
    }
  }

  private isMouseOver(
    event: MouseMoveEvent,
    position: PositionComponent,
    boundingBox: BoundingBoxComponent,
    text: TextComponent
  ): boolean {
    let boundingBoxLeft, boundingBoxRight, boundingBoxTop, boundingBoxBottom;

    // Position by center
    if (text && text.alignment === "center") {
      boundingBoxLeft = position.position.x - boundingBox.width / 2;
      boundingBoxRight = position.position.x + boundingBox.width / 2;
      boundingBoxTop = position.position.y - boundingBox.height / 2;
      boundingBoxBottom = position.position.y + boundingBox.height / 2;
    } else {
      boundingBoxLeft = position.position.x;
      boundingBoxRight = position.position.x + boundingBox.width;
      boundingBoxTop = position.position.y - boundingBox.height / 2;
      boundingBoxBottom = position.position.y + boundingBox.height / 2;
    }

    return (
      event.x > boundingBoxLeft &&
      event.x < boundingBoxRight &&
      event.y > boundingBoxTop &&
      event.y < boundingBoxBottom
    );
  }

  update(): void {
    // This system is now fully event-driven and does not need an update loop.
  }
}

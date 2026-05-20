import { IGameContext } from "../core/GameContext";
import {
  ClickableComponent,
  BoundingBoxComponent,
  PositionComponent,
  TextComponent,
} from "../components";
import { MenuOptionHoveredEvent } from "../events/UIEvents";
import { MouseMoveEvent } from "../events/InputEvents";
import { Entity } from "../managers/EntityManager";
import { System } from "./System";

export class HoverSystem extends System {
  private lastHoveredEntity: Entity | null = null;
  private boundMouseMove = this.handleMouseMove.bind(this);

  constructor(context: IGameContext) {
    super(context);
    this.eventBus.subscribe("mouseMove", this.boundMouseMove);
  }

  public dispose(): void {
    this.eventBus.unsubscribe("mouseMove", this.boundMouseMove);
  }

  private handleMouseMove(event: MouseMoveEvent): void {
    const entities = this.entityManager.queryEntities([
      ClickableComponent.name,
      BoundingBoxComponent.name,
      PositionComponent.name,
      TextComponent.name,
    ]);

    let currentlyHoveredEntity: Entity | null = null;

    for (const entity of entities) {
      const position = this.entityManager.getComponent<PositionComponent>(
        entity,
        PositionComponent.name
      )!;
      const boundingBox = this.entityManager.getComponent<BoundingBoxComponent>(
        entity,
        BoundingBoxComponent.name
      )!;
      const text = this.entityManager.getComponent<TextComponent>(
        entity,
        TextComponent.name
      )!;

      if (this.isMouseOver(event, position, boundingBox, text)) {
        currentlyHoveredEntity = entity;
        break; // Assume only one entity can be hovered at a time
      }
    }

    // Handle state changes
    if (this.lastHoveredEntity !== currentlyHoveredEntity) {
      if (currentlyHoveredEntity) {
        this.eventBus.publish(
          "menuOptionHovered",
          new MenuOptionHoveredEvent(currentlyHoveredEntity)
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

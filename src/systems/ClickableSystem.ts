import { IGameContext } from "../core/GameContext";
import {
  ClickableComponent,
  BoundingBoxComponent,
  PositionComponent,
} from "../components";
import { ClickEvent } from "../events/InputEvents";
import { System } from "./System";

export class ClickableSystem extends System {
  private boundClick = this.handleMouseClick.bind(this);

  constructor(context: IGameContext) {
    super(context);
    this.eventBus.subscribe("click", this.boundClick);
  }

  public dispose(): void {
    this.eventBus.unsubscribe("click", this.boundClick);
  }

  private handleMouseClick(event: ClickEvent) {
    const clickableEntities = this.entityManager.queryEntities([
      PositionComponent.name,
      BoundingBoxComponent.name,
      ClickableComponent.name,
    ]);

    for (const entity of clickableEntities) {
      const position = this.entityManager.getComponent<PositionComponent>(
        entity,
        PositionComponent.name
      )!.position;
      const boundingBox = this.entityManager.getComponent<BoundingBoxComponent>(
        entity,
        BoundingBoxComponent.name
      )!;
      const clickable = this.entityManager.getComponent<ClickableComponent>(
        entity,
        ClickableComponent.name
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

import { EventBus } from "./EventBus";
import {
  ClickEvent,
  KeyDownEvent,
  MouseMoveEvent,
  PauseGameEvent,
  RightClickEvent,
  ToggleMuteEvent,
  VisibilityChangeEvent,
} from "../events/InputEvents";
import { EntityManager } from "./EntityManager";
import { PositionComponent } from "../components/PositionComponent";
import { BoundingBoxComponent } from "../components/BoundingBoxComponent";
import { ClickableComponent } from "../components/ClickableComponent";

export class InputSystem {
  constructor(
    private eventBus: EventBus,
    private entityManager: EntityManager
  ) {
    this.setupEventListeners();
  }

  private setupEventListeners(): void {
    addEventListener("mousemove", (event: MouseEvent) => {
      this.eventBus.publish(
        "mouseMove",
        new MouseMoveEvent(event.clientX, event.clientY)
      );
    });

    addEventListener("click", (event) => {
      const clickX = event.clientX;
      const clickY = event.clientY;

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
        const boundingBox =
          this.entityManager.getComponent<BoundingBoxComponent>(
            entity,
            "BoundingBoxComponent"
          )!;
        const clickable = this.entityManager.getComponent<ClickableComponent>(
          entity,
          "ClickableComponent"
        )!;

        let boundingBoxLeft,
          boundingBoxRight,
          boundingBoxTop,
          boundingBoxBottom;

        // Position by center
        boundingBoxLeft = position.x - boundingBox.width / 2;
        boundingBoxRight = position.x + boundingBox.width / 2;
        boundingBoxTop = position.y - boundingBox.height / 2;
        boundingBoxBottom = position.y + boundingBox.height / 2;

        if (
          clickX > boundingBoxLeft &&
          clickX < boundingBoxRight &&
          clickY > boundingBoxTop &&
          clickY < boundingBoxBottom
        ) {
          clickable.onClick();
          return; // Stop after the first clicked entity
        }
      }

      this.eventBus.publish("click", new ClickEvent(clickX, clickY));
    });

    addEventListener("keydown", (event) => {
      if (event.key === "m") {
        this.eventBus.publish("toggleMute", new ToggleMuteEvent());
        return;
      }

      if (event.key === "Escape") {
        this.eventBus.publish("pauseGame", new PauseGameEvent());
        return;
      }

      this.eventBus.publish("keyDown", new KeyDownEvent(event.key));
    });

    addEventListener("contextmenu", (event: MouseEvent) => {
      event.preventDefault();
      this.eventBus.publish(
        "rightClick",
        new RightClickEvent(event.clientX, event.clientY)
      );
    });

    document.addEventListener("visibilitychange", () => {
      this.eventBus.publish(
        "visibilityChange",
        new VisibilityChangeEvent(!document.hidden)
      );
    });
  }
}

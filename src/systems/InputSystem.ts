import { EventBus } from "./EventBus";
import {
  ClickEvent,
  KeyDownEvent,
  MouseMoveEvent,
  PauseGameEvent,
  RightClickEvent,
  ToggleMuteEvent,
  ToggleThemeEvent,
  VisibilityChangeEvent,
} from "../events/InputEvents";
import { gameConfig } from "../config/game-config";

export class InputSystem {
  constructor(private eventBus: EventBus) {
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
      const soundIconRect = gameConfig.ui.soundIcon;
      const clickX = event.clientX;
      const clickY = event.clientY;

      if (
        clickX > soundIconRect.x &&
        clickX < soundIconRect.x + soundIconRect.width &&
        clickY > soundIconRect.y &&
        clickY < soundIconRect.y + soundIconRect.height
      ) {
        this.eventBus.publish("toggleMute", new ToggleMuteEvent());
        return;
      }

      const themeIconRect = gameConfig.ui.themeIcon;
      if (
        clickX > themeIconRect.x &&
        clickX < themeIconRect.x + themeIconRect.width &&
        clickY > themeIconRect.y &&
        clickY < themeIconRect.y + themeIconRect.height
      ) {
        this.eventBus.publish("toggleTheme", new ToggleThemeEvent());
        return;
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

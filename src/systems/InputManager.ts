import { EventBus } from "../core/EventBus";
import {
  ClickEvent,
  KeyDownEvent,
  MouseMoveEvent,
  ResizeEndEvent,
  ResizeEvent,
  ResizeStartEvent,
  RightClickEvent,
  VisibilityChangeEvent,
} from "../events/InputEvents";
import { debounce } from "../lib/utils";

export class InputManager {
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
      this.eventBus.publish(
        "click",
        new ClickEvent(event.clientX, event.clientY)
      );
    });

    addEventListener("keydown", (event) => {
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

    let isResizing = false;

    const debouncedResize = debounce(() => {
      this.eventBus.publish(
        "resize",
        new ResizeEvent(window.innerWidth, window.innerHeight)
      );
      this.eventBus.publish("resizeEnd", new ResizeEndEvent());
      isResizing = false; // Reset the flag here
    }, 250);

    addEventListener("resize", () => {
      if (!isResizing) {
        this.eventBus.publish("resizeStart", new ResizeStartEvent());
        isResizing = true;
      }
      debouncedResize();
    });
  }
}

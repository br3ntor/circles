import { EntityManager } from "../core/EntityManager";
import { EventBus } from "../core/EventBus";
import { RenderComponent } from "../components/RenderComponent";
import { ThemeChangedEvent } from "../events/ThemeEvents";
import { System } from "./System";
import { SystemContext } from "../core/SystemContext";
import { AssetManager } from "../managers/AssetManager";

export class PlayerThemeSystem extends System {
  constructor(
    entityManager: EntityManager,
    eventBus: EventBus,
    canvas: HTMLCanvasElement,
    assetManager: AssetManager
  ) {
    super(entityManager, eventBus, canvas, assetManager);

    this.eventBus.subscribe("themeChanged", this.handleThemeChange.bind(this));
  }

  private handleThemeChange(event: ThemeChangedEvent): void {
    const playerEntities = this.entityManager.queryEntities([
      "PlayerTagComponent",
      "RenderComponent",
    ]);

    console.log("PlayerThemeSystem: Theme changed, updating player color.");
    for (const entity of playerEntities) {
      const renderComponent = this.entityManager.getComponent<RenderComponent>(
        entity,
        "RenderComponent"
      );
      if (renderComponent) {
        renderComponent.color = event.theme.primary;
      }
    }
  }

  public update(context: SystemContext): void {
    // This system does not need to run on every frame.
    // Its logic is purely event-driven.
  }
}

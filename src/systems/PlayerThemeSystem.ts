import { IGameContext } from "../core/GameContext";
import { RenderComponent, PlayerTagComponent } from "../components";
import { ThemeChangedEvent } from "../events/ThemeEvents";
import { System } from "./System";
import { SystemContext } from "../core/SystemContext";

export class PlayerThemeSystem extends System {
  constructor(context: IGameContext) {
    super(context);

    this.eventBus.subscribe("themeChanged", this.handleThemeChange.bind(this));
  }

  private handleThemeChange(event: ThemeChangedEvent): void {
    const playerEntities = this.entityManager.queryEntities([
      PlayerTagComponent.name,
      RenderComponent.name,
    ]);

    console.log("PlayerThemeSystem: Theme changed, updating player color.");
    for (const entity of playerEntities) {
      const renderComponent = this.entityManager.getComponent<RenderComponent>(
        entity,
        RenderComponent.name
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

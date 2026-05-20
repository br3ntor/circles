import { IGameContext } from "../core/GameContext";
import { RenderComponent, PlayerTagComponent } from "../components";
import { ThemeChangedEvent } from "../events/ThemeEvents";
import { System } from "./System";
import { SystemContext } from "../core/SystemContext";

export class PlayerThemeSystem extends System {
  private boundThemeChange = this.handleThemeChange.bind(this);

  constructor(context: IGameContext) {
    super(context);

    this.eventBus.subscribe("themeChanged", this.boundThemeChange);
  }

  public dispose(): void {
    this.eventBus.unsubscribe("themeChanged", this.boundThemeChange);
  }

  private handleThemeChange(event: ThemeChangedEvent): void {
    const playerEntities = this.entityManager.queryEntities([
      PlayerTagComponent.name,
      RenderComponent.name,
    ]);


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

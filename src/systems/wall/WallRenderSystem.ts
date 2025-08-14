import { PositionComponent } from "../../components/core/PositionComponent";
import { WallComponent } from "../../components/wall/WallComponent";
import { SystemContext } from "../../core/SystemContext";
import { RenderSystem } from "../core/RenderSystem";
import { gameConfig } from "../../config/game-config";
import { AssetManager } from "../../managers/AssetManager";
import { EntityManager } from "../../core/EntityManager";
import { EventBus } from "../../core/EventBus";
import { ThemeChangedEvent } from "../../events/ThemeEvents";

type Theme = typeof gameConfig.theme.light;

export class WallRenderSystem extends RenderSystem {
  private theme: Theme;

  constructor(
    entityManager: EntityManager,
    eventBus: EventBus,
    canvas: HTMLCanvasElement,
    assetManager: AssetManager
  ) {
    super(entityManager, eventBus, canvas, assetManager);
    const themeName = gameConfig.theme.defaultTheme as keyof Omit<
      typeof gameConfig.theme,
      "defaultTheme"
    >;
    this.theme = gameConfig.theme[themeName];
    this.eventBus.subscribe("themeChanged", (event: ThemeChangedEvent) => {
      this.theme = event.theme;
    });
  }

  public draw(context: SystemContext): void {
    const entities = this.entityManager.queryEntities([WallComponent.name]);
    if (entities.length === 0) {
      return;
    }
    const ctx = this.canvas.getContext("2d");
    if (!ctx) return;

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(100, 0);
    ctx.lineTo(100, this.canvas.height);
    for (const entity of this.entityManager.queryEntities([
      WallComponent.name,
    ])) {
      const position = this.entityManager.getComponent<PositionComponent>(
        entity,
        PositionComponent.name
      );
      if (!position) {
        continue;
      }
    }
    ctx.lineWidth = 10;
    ctx.strokeStyle = this.theme.primary;
    ctx.stroke();
    ctx.closePath();
    ctx.restore();
  }
}

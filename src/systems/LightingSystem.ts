import { AssetManager } from "../managers/AssetManager";
import { EntityManager } from "../core/EntityManager";
import { EventBus } from "../core/EventBus";
import { CollisionEvent } from "../events/CollisionEvents";
import {
  BehaviorComponent,
  LightingBehaviorConfig,
  RenderComponent,
} from "../components";
import { gameConfig } from "../config/game-config";
import { System } from "./System";
import { SystemContext } from "../core/SystemContext";

export class LightingSystem extends System {
  private fadeSpeed: number;
  private collisionOpacity: number;

  constructor(
    entityManager: EntityManager,
    eventBus: EventBus,
    canvas: HTMLCanvasElement,
    assetManager: AssetManager
  ) {
    super(entityManager, eventBus, canvas, assetManager);
    this.eventBus.subscribe("collision", this.handleCollision.bind(this));

    // Define a type that only includes the theme names (e.g., 'light', 'dark')
    type ThemeName = keyof Omit<typeof gameConfig.theme, "defaultTheme">;

    // Get the default theme name and assert it as a valid ThemeName
    const themeName = gameConfig.theme.defaultTheme as ThemeName;

    // Safely access the theme configuration
    const themeConfig = gameConfig.theme[themeName];

    this.fadeSpeed = themeConfig.particle.fadeSpeed;
    this.collisionOpacity = themeConfig.particle.collisionOpacity;
  }

  private handleCollision(event: CollisionEvent): void {
    const { entityA, entityB } = event;

    this.processEntity(entityA);
    this.processEntity(entityB);
  }

  private processEntity(entity: number): void {
    const behaviorComponent =
      this.entityManager.getComponent<BehaviorComponent>(
        entity,
        "BehaviorComponent"
      );
    if (!behaviorComponent) return;

    const lightingBehavior = behaviorComponent.behaviors.find(
      (b: { type: string }) => b.type === "lighting"
    ) as LightingBehaviorConfig | undefined;

    if (lightingBehavior?.mode === "lightUp") {
      const renderComponent = this.entityManager.getComponent<RenderComponent>(
        entity,
        "RenderComponent"
      );
      if (renderComponent) {
        renderComponent.isLit = true;
        renderComponent.opacity = this.collisionOpacity;
      }
    }
  }

  public update(context: SystemContext): void {
    const entities = this.entityManager.queryEntities(["RenderComponent"]);

    for (const entity of entities) {
      const render = this.entityManager.getComponent<RenderComponent>(
        entity,
        "RenderComponent"
      );

      if (render?.isLit) {
        render.opacity *= this.fadeSpeed;

        const isFaded =
          this.fadeSpeed > 1
            ? render.opacity >= render.initialOpacity
            : render.opacity <= render.initialOpacity;

        if (isFaded) {
          render.opacity = render.initialOpacity;
          render.isLit = false;
        }
      }
    }
  }
}

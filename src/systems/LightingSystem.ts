import { AssetManager } from "../managers/AssetManager";
import { EntityManager } from "../core/EntityManager";
import { EventBus } from "../core/EventBus";
import { CollisionEvent } from "../events/CollisionEvents";
import { RenderComponent, LightingComponent } from "../components";
import { System } from "./System";
import { SystemContext } from "../core/SystemContext";

export class LightingSystem extends System {
  constructor(
    entityManager: EntityManager,
    eventBus: EventBus,
    canvas: HTMLCanvasElement,
    assetManager: AssetManager
  ) {
    super(entityManager, eventBus, canvas, assetManager);
    this.eventBus.subscribe("collision-start", this.handleCollision.bind(this));
  }

  private handleCollision(event: CollisionEvent): void {
    const { entityA, entityB } = event;

    this.processEntity(entityA);
    this.processEntity(entityB);
  }

  private processEntity(entity: number): void {
    const lighting = this.entityManager.getComponent<LightingComponent>(
      entity,
      "LightingComponent"
    );

    if (lighting) {
      lighting.isLit = true;
      lighting.litTimer = 0;
    }
  }

  public update(context: SystemContext): void {
    const entities = this.entityManager.queryEntities([
      "LightingComponent",
      "RenderComponent",
    ]);

    for (const entity of entities) {
      const lighting = this.entityManager.getComponent<LightingComponent>(
        entity,
        "LightingComponent"
      );
      const render = this.entityManager.getComponent<RenderComponent>(
        entity,
        "RenderComponent"
      );

      if (
        lighting &&
        render &&
        lighting.isLit &&
        typeof render.fillOpacity === "number"
      ) {
        lighting.litTimer += context.deltaTime;

        if (lighting.litTimer >= lighting.litDuration) {
          lighting.isLit = false;
          lighting.litTimer = 0;
          render.fillOpacity = lighting.initialOpacity;
        } else {
          const fadeProgress = lighting.litTimer / lighting.litDuration;
          render.fillOpacity =
            lighting.litOpacity -
            (lighting.litOpacity - lighting.initialOpacity) * fadeProgress;
        }
      }
    }
  }
}

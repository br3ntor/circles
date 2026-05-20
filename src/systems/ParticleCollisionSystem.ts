import { IGameContext } from "../core/GameContext";
import { CollisionEvent } from "../events/CollisionEvents";
import { RenderComponent, LightingComponent } from "../components";
import { System } from "./System";
import { SystemContext } from "../core/SystemContext";

export class ParticleCollisionSystem extends System {
  private boundCollision = this.handleCollision.bind(this);

  constructor(context: IGameContext) {
    super(context);
    this.eventBus.subscribe("collision-start", this.boundCollision);
  }

  public dispose(): void {
    this.eventBus.unsubscribe("collision-start", this.boundCollision);
  }

  private handleCollision(event: CollisionEvent): void {
    const { entityA, entityB } = event;

    this.eventBus.publish("playSound", { name: "particleCollision" });

    this.processEntity(entityA);
    this.processEntity(entityB);
  }

  private processEntity(entity: number): void {
    const lighting = this.entityManager.getComponent<LightingComponent>(
      entity,
      LightingComponent.name
    );

    if (lighting) {
      lighting.isLit = true;
      lighting.litTimer = 0;
    }
  }

  public update(context: SystemContext): void {
    const entities = this.entityManager.queryEntities([
      LightingComponent.name,
      RenderComponent.name,
    ]);

    for (const entity of entities) {
      const lighting = this.entityManager.getComponent<LightingComponent>(
        entity,
        LightingComponent.name
      );
      const render = this.entityManager.getComponent<RenderComponent>(
        entity,
        RenderComponent.name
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

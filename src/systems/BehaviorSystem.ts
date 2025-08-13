import { AssetManager } from "../managers/AssetManager";
import { EntityManager } from "../core/EntityManager";
import { WanderBehaviorComponent } from "../components/WanderBehaviorComponent";
import { VelocityComponent } from "../components";
import { Vector2 } from "../lib/Vector2";
import { System } from "./System";
import { SystemContext } from "../core/SystemContext";
import { EventBus } from "../core/EventBus";

export class BehaviorSystem extends System {
  constructor(
    entityManager: EntityManager,
    eventBus: EventBus,
    canvas: HTMLCanvasElement,
    assetManager: AssetManager
  ) {
    super(entityManager, eventBus, canvas, assetManager);
  }

  public update(context: SystemContext): void {
    this.updateWanderBehavior(context.deltaTime);
  }

  private updateWanderBehavior(deltaTime: number): void {
    const entities = this.entityManager.queryEntities([
      "WanderBehaviorComponent",
      "VelocityComponent",
    ]);

    for (const entity of entities) {
      if (this.entityManager.hasComponent(entity, "FrozenComponent")) {
        continue;
      }
      const wander = this.entityManager.getComponent<WanderBehaviorComponent>(
        entity,
        "WanderBehaviorComponent"
      );
      const velocity = this.entityManager.getComponent<VelocityComponent>(
        entity,
        "VelocityComponent"
      );

      if (wander && velocity) {
        wander.wanderAngle += (Math.random() - 0.5) * wander.wanderRandomness;
        const wanderForce = new Vector2(
          Math.cos(wander.wanderAngle),
          Math.sin(wander.wanderAngle)
        ).multiply(wander.wanderRate);
        velocity.velocity.add(wanderForce);
      }
    }
  }
}

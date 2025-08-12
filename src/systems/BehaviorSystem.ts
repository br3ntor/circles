import { EntityManager } from "./EntityManager";
import { WanderBehaviorComponent } from "../components/WanderBehaviorComponent";
import { VelocityComponent } from "../components";
import { Vector2 } from "../lib/Vector2";
import { System } from "./System";
import { SystemContext } from "./SystemContext";
import { EventBus } from "./EventBus";

export class BehaviorSystem extends System {
  constructor(
    entityManager: EntityManager,
    eventBus: EventBus,
    canvas: HTMLCanvasElement
  ) {
    super(entityManager, eventBus, canvas);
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

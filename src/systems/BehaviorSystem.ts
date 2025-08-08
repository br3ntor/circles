import { EntityManager } from "./EntityManager";
import { WanderBehaviorComponent } from "../components/WanderBehaviorComponent";
import { VelocityComponent } from "../components/VelocityComponent";
import { Vector2 } from "../lib/Vector2";

export class BehaviorSystem {
  constructor(private entityManager: EntityManager) {}

  public update(deltaTime: number): void {
    this.updateWanderBehavior(deltaTime);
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

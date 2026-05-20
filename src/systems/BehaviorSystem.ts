import { IGameContext } from "../core/GameContext";
import { WanderBehaviorComponent, VelocityComponent, FrozenComponent } from "../components";
import { Vector2 } from "../lib/Vector2";
import { System } from "./System";
import { SystemContext } from "../core/SystemContext";

export class BehaviorSystem extends System {
  constructor(context: IGameContext) {
    super(context);
  }

  public update(context: SystemContext): void {
    this.updateWanderBehavior(context.deltaTime);
  }

  private updateWanderBehavior(deltaTime: number): void {
    const entities = this.entityManager.queryEntities([
      WanderBehaviorComponent.name,
      VelocityComponent.name,
    ]);

    for (const entity of entities) {
      if (this.entityManager.hasComponent(entity, FrozenComponent.name)) {
        continue;
      }
      const wander = this.entityManager.getComponent<WanderBehaviorComponent>(
        entity,
        WanderBehaviorComponent.name
      );
      const velocity = this.entityManager.getComponent<VelocityComponent>(
        entity,
        VelocityComponent.name
      );

      if (wander && velocity) {
        wander.wanderAngle += (Math.random() - 0.5) * wander.wanderRandomness;
        const wanderForce = new Vector2(
          Math.cos(wander.wanderAngle),
          Math.sin(wander.wanderAngle)
        ).multiply(wander.wanderRate);
        velocity.velocity = velocity.velocity.add(wanderForce);
      }
    }
  }
}

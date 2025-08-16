import { EntityManager } from "../core/EntityManager";
import { EventBus } from "../core/EventBus";
import { System } from "./System";
import { CollisionEvent } from "../events/CollisionEvents";
import { GoalComponent, ParticleComponent } from "../components";
import { AssetManager } from "../managers/AssetManager";

export class GoalSystem extends System {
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

    const entityAIsParticle = this.entityManager.hasComponent(
      entityA,
      "ParticleComponent"
    );
    const entityBIsGoal = this.entityManager.hasComponent(
      entityB,
      "GoalComponent"
    );

    const entityBIsParticle = this.entityManager.hasComponent(
      entityB,
      "ParticleComponent"
    );
    const entityAIsGoal = this.entityManager.hasComponent(
      entityA,
      "GoalComponent"
    );

    if (
      (entityAIsParticle && entityBIsGoal) ||
      (entityBIsParticle && entityAIsGoal)
    ) {
      const particle = entityAIsParticle ? entityA : entityB;
      const goal = entityAIsGoal ? entityA : entityB;

      // Dispatch a specific event for this interaction
      this.eventBus.publish(
        "particle-goal-collision",
        new CustomEvent("particle-goal-collision", {
          detail: { particle, goal },
        })
      );

      // Example logic: remove the particle
      this.entityManager.destroyEntity(particle);
    }
  }

  public update(): void {
    // This system is event-driven, so update might not be needed.
  }
}

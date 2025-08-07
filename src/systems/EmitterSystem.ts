import { EntityManager } from "./EntityManager";
import { EmitterComponent } from "../components/EmitterComponent";
import { PositionComponent } from "../components/PositionComponent";
import { VelocityComponent } from "../components/VelocityComponent";
import { RenderComponent } from "../components/RenderComponent";
import { LifetimeComponent } from "../components/LifetimeComponent";
import { Vector2 } from "../lib/Vector2";

export class EmitterSystem {
  constructor(private entityManager: EntityManager) {}

  public update(deltaTime: number): void {
    const entities = this.entityManager.queryEntities([
      "EmitterComponent",
      "PositionComponent",
    ]);

    for (const entity of entities) {
      const emitter = this.entityManager.getComponent<EmitterComponent>(
        entity,
        "EmitterComponent"
      );
      const position = this.entityManager.getComponent<PositionComponent>(
        entity,
        "PositionComponent"
      );

      if (emitter && position) {
        emitter.timeSinceLastEmission += deltaTime;
        const emissionInterval = 1 / emitter.emissionRate;

        while (emitter.timeSinceLastEmission >= emissionInterval) {
          this.emitParticle(emitter, position);
          emitter.timeSinceLastEmission -= emissionInterval;
        }
      }
    }
  }

  private emitParticle(
    emitter: EmitterComponent,
    position: PositionComponent
  ): void {
    const particle = this.entityManager.createEntity();
    this.entityManager.addComponent(
      particle,
      new PositionComponent(
        new Vector2(position.position.x, position.position.y)
      )
    );
    this.entityManager.addComponent(
      particle,
      new VelocityComponent(
        new Vector2(Math.random() * 2 - 1, Math.random() * 2 - 1)
      )
    );
    this.entityManager.addComponent(particle, new RenderComponent("white", 2));
    this.entityManager.addComponent(particle, new LifetimeComponent(1));
  }
}

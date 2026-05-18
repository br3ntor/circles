import { IGameContext } from "../core/GameContext";
import {
  EmitterComponent,
  ParticleComponent,
  PositionComponent,
  FrozenComponent,
} from "../components";
import { createEntityFromConfig } from "../entity-factories/createEntity";
import { System } from "./System";
import { SystemContext } from "../core/SystemContext";

export class EmitterSystem extends System {
  constructor(context: IGameContext) {
    super(context);
  }

  public update(context: SystemContext): void {
    const { deltaTime } = context;
    const entities = this.entityManager.queryEntities([
      EmitterComponent.name,
      PositionComponent.name,
    ]);

    for (const entity of entities) {
      if (this.entityManager.hasComponent(entity, FrozenComponent.name)) {
        continue;
      }
      const emitter = this.entityManager.getComponent<EmitterComponent>(
        entity,
        EmitterComponent.name
      );
      const position = this.entityManager.getComponent<PositionComponent>(
        entity,
        PositionComponent.name
      );

      if (emitter && position) {
        emitter.timeSinceLastEmission += deltaTime;
        const emissionInterval = 1 / emitter.emissionRate;

        if (emitter.timeSinceLastEmission >= emissionInterval) {
          const particle = createEntityFromConfig(
            this.entityManager,
            this.assetManager,
            emitter.particleEntity,
            this.canvas.width,
            this.canvas.height
          );
          this.entityManager.addComponent(particle, new ParticleComponent());
          const particlePosition =
            this.entityManager.getComponent<PositionComponent>(
              particle,
              PositionComponent.name
            );
          if (particlePosition) {
            particlePosition.position.x = position.position.x;
            particlePosition.position.y = position.position.y;
          }
          emitter.timeSinceLastEmission = 0;
        }
      }
    }
  }
}

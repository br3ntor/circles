import { EntityManager } from "./EntityManager";
import { PatternComponent } from "../components/PatternComponent";
import { PositionComponent } from "../components/PositionComponent";
import { VelocityComponent } from "../components/VelocityComponent";
import { RenderComponent } from "../components/RenderComponent";
import { LifetimeComponent } from "../components/LifetimeComponent";
import { Vector2 } from "../lib/Vector2";

export class PatternSystem {
  constructor(private entityManager: EntityManager) {}

  public update(): void {
    const entities = this.entityManager.queryEntities([
      "PatternComponent",
      "PositionComponent",
      "TriggerComponent",
    ]);

    for (const entity of entities) {
      const pattern = this.entityManager.getComponent<PatternComponent>(
        entity,
        "PatternComponent"
      );
      const position = this.entityManager.getComponent<PositionComponent>(
        entity,
        "PositionComponent"
      );

      if (pattern && position) {
        this.emitPattern(pattern, position);
        this.entityManager.removeComponent(entity, "TriggerComponent");
      }
    }
  }

  private emitPattern(
    pattern: PatternComponent,
    position: PositionComponent
  ): void {
    // This is a simple burst pattern for now.
    // More complex patterns can be added here based on pattern.patternType.
    for (let i = 0; i < pattern.particleCount; i++) {
      const particle = this.entityManager.createEntity();
      this.entityManager.addComponent(
        particle,
        new PositionComponent(
          new Vector2(position.position.x, position.position.y)
        )
      );
      const angle = (i / pattern.particleCount) * Math.PI * 2;
      const speed = 50;
      this.entityManager.addComponent(
        particle,
        new VelocityComponent(
          new Vector2(Math.cos(angle) * speed, Math.sin(angle) * speed)
        )
      );
      this.entityManager.addComponent(
        particle,
        new RenderComponent({ color: "yellow", radius: 2 })
      );
      this.entityManager.addComponent(particle, new LifetimeComponent(1000));
    }
  }
}

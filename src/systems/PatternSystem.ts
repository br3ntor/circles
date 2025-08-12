import { EntityManager } from "./EntityManager";
import {
  PatternComponent,
  PositionComponent,
  VelocityComponent,
  RenderComponent,
  LifetimeComponent,
} from "../components";
import { Vector2 } from "../lib/Vector2";
import { System } from "./System";
import { SystemContext } from "./SystemContext";
import { EventBus } from "./EventBus";

export class PatternSystem extends System {
  constructor(
    entityManager: EntityManager,
    eventBus: EventBus,
    canvas: HTMLCanvasElement
  ) {
    super(entityManager, eventBus, canvas);
  }

  public update(context: SystemContext): void {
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

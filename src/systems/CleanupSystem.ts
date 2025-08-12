import { EntityManager } from "./EntityManager";
import { HealthComponent } from "../components";
import { System } from "./System";

import { EventBus } from "./EventBus";
import { SystemContext } from "./SystemContext";

export class CleanupSystem extends System {
  constructor(
    entityManager: EntityManager,
    eventBus: EventBus,
    canvas: HTMLCanvasElement
  ) {
    super(entityManager, eventBus, canvas);
  }

  public update(context: SystemContext): void {
    const entities = this.entityManager.queryEntities(["HealthComponent"]);

    for (const entity of entities) {
      const healthComponent = this.entityManager.getComponent<HealthComponent>(
        entity,
        "HealthComponent"
      );

      if (healthComponent && healthComponent.health <= 0) {
        this.entityManager.destroyEntity(entity);
      }
    }
  }
}

import { AssetManager } from "../managers/AssetManager";
import { EntityManager } from "../core/EntityManager";
import { HealthComponent } from "../components";
import { System } from "./System";

import { EventBus } from "../core/EventBus";
import { SystemContext } from "../core/SystemContext";

export class CleanupSystem extends System {
  constructor(
    entityManager: EntityManager,
    eventBus: EventBus,
    canvas: HTMLCanvasElement,
    assetManager: AssetManager
  ) {
    super(entityManager, eventBus, canvas, assetManager);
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

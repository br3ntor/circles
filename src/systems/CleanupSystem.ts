import { EntityManager } from "./EntityManager";
import { HealthComponent } from "../components/HealthComponent";

export class CleanupSystem {
  constructor(private entityManager: EntityManager) {}

  public update(): void {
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

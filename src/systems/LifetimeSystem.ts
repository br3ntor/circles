import { EntityManager } from "./EntityManager";
import { LifetimeComponent } from "../components/LifetimeComponent";

export class LifetimeSystem {
  constructor(private entityManager: EntityManager) {}

  public update(deltaTime: number): void {
    const entities = this.entityManager.queryEntities(["LifetimeComponent"]);

    for (const entity of entities) {
      const lifetimeComponent =
        this.entityManager.getComponent<LifetimeComponent>(
          entity,
          "LifetimeComponent"
        );

      if (lifetimeComponent) {
        lifetimeComponent.remaining -= deltaTime;
        if (lifetimeComponent.remaining <= 0) {
          this.entityManager.destroyEntity(entity);
        }
      }
    }
  }
}

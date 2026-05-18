import { IGameContext } from "../core/GameContext";
import { HealthComponent } from "../components";
import { System } from "./System";
import { SystemContext } from "../core/SystemContext";

export class CleanupSystem extends System {
  constructor(context: IGameContext) {
    super(context);
  }

  public update(context: SystemContext): void {
    const entities = this.entityManager.queryEntities([
      HealthComponent.name,
    ]);

    for (const entity of entities) {
      const healthComponent = this.entityManager.getComponent<HealthComponent>(
        entity,
        HealthComponent.name
      );

      if (healthComponent && healthComponent.health <= 0) {
        this.entityManager.destroyEntity(entity);
      }
    }
  }
}

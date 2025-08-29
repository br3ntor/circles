import { IGameContext } from "../core/GameContext";
import { LifetimeComponent } from "../components";
import { System } from "./System";
import { SystemContext } from "../core/SystemContext";

export class LifetimeSystem extends System {
  constructor(context: IGameContext) {
    super(context);
  }

  public update(context: SystemContext): void {
    const { deltaTime } = context;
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

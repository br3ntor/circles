import { IGameContext } from "../../core/GameContext";
import { PositionComponent, VelocityComponent, FrozenComponent } from "../../components";
import { System } from "../System";
import { SystemContext } from "../../core/SystemContext";

export class MovementSystem extends System {
  constructor(context: IGameContext) {
    super(context);
  }

  public update(context: SystemContext): void {
    const { deltaTime } = context;
    const entities = this.entityManager.queryEntities([
      PositionComponent.name,
      VelocityComponent.name,
    ]);

    for (const entity of entities) {
      if (this.entityManager.hasComponent(entity, FrozenComponent.name)) {
        continue;
      }
      const positionComponent =
        this.entityManager.getComponent<PositionComponent>(
          entity,
          PositionComponent.name
        );
      const velocityComponent =
        this.entityManager.getComponent<VelocityComponent>(
          entity,
          VelocityComponent.name
        );

      if (positionComponent && velocityComponent) {
        positionComponent.position.x +=
          velocityComponent.velocity.x * deltaTime;
        positionComponent.position.y +=
          velocityComponent.velocity.y * deltaTime;
      }
    }
  }
}

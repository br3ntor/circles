import { IGameContext } from "../core/GameContext";
import {
  PlayerTagComponent,
  PositionComponent,
  VelocityComponent,
} from "../components";
import { MouseMoveEvent } from "../events/InputEvents";
import { Vector2 } from "../lib/Vector2";
import { System } from "./System";
import { SystemContext } from "../core/SystemContext";

export class PlayerMovementSystem extends System {
  private mousePosition: Vector2 = new Vector2(0, 0);
  private handleMouseMoveBound: (event: MouseMoveEvent) => void;

  constructor(context: IGameContext) {
    super(context);

    this.handleMouseMoveBound = this.handleMouseMove.bind(this);
    this.eventBus.subscribe("mouseMove", this.handleMouseMoveBound);
  }

  public override dispose(): void {
    this.eventBus.unsubscribe("mouseMove", this.handleMouseMoveBound);
  }

  private handleMouseMove(event: MouseMoveEvent): void {
    this.mousePosition.x = event.x;
    this.mousePosition.y = event.y;
  }

  update(context: SystemContext): void {
    const entities = this.entityManager.queryEntities([
      PlayerTagComponent.name,
      PositionComponent.name,
      VelocityComponent.name,
    ]);

    for (const entity of entities) {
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
        const target = this.mousePosition;
        const direction = target.add(positionComponent.position.multiply(-1));

        if (direction.magnitude() <= 2) {
          velocityComponent.velocity = new Vector2(0, 0);
          continue;
        }

        const normalizedDirection = direction.normalize();
        velocityComponent.velocity = normalizedDirection.multiply(100); // speed
      }
    }
  }
}

import { IGameContext } from "../core/GameContext";
import { System } from "./System";
// import { PlayerTagComponent } from "../components/PlayerTagComponent";
import { GoalComponent } from "../components/GoalComponent";
import { PositionComponent } from "../components/core/PositionComponent";
import { RenderComponent } from "../components/RenderComponent";
import { distance } from "../lib/utils";
import { FrozenComponent, GuardianComponent, VelocityComponent } from "../components";
import { PlayerTagComponent } from "../components/PlayerTagComponent";
import { logger } from "../lib/logger";

export class GoalSystem extends System {
  constructor(context: IGameContext) {
    super(context);
  }

  /**
   * Pubishes level-complete event when player enters the goal
   */
  public update(): void {
    const player = this.entityManager.queryEntities([PlayerTagComponent.name])[0];
    const goal = this.entityManager.queryEntities([GoalComponent.name])[0];

    if (player === undefined || goal === undefined) {
      return;
    }

    const playerPosition = this.entityManager.getComponent(
      player,
      PositionComponent.name
    ) as PositionComponent;
    const playerRender = this.entityManager.getComponent(
      player,
      RenderComponent.name
    ) as RenderComponent;

    const goalPosition = this.entityManager.getComponent(
      goal,
      PositionComponent.name
    ) as PositionComponent;
    const goalRender = this.entityManager.getComponent(
      goal,
      RenderComponent.name
    ) as RenderComponent;
    const goalComponent = this.entityManager.getComponent(
      goal,
      GoalComponent.name
    ) as GoalComponent;

    if (
      !playerPosition ||
      !playerRender ||
      !goalPosition ||
      !goalRender ||
      !goalComponent
    ) {
      return;
    }

    const dist = distance(
      playerPosition.position.x,
      playerPosition.position.y,
      goalPosition.position.x,
      goalPosition.position.y
    );

    if (
      dist < goalRender.radius - playerRender.radius - 5 && // -5 for a little buffer
      !goalComponent.isReached
    ) {
      goalComponent.isReached = true;
      goalRender.fillOpacity = 1;
      logger.info("Player has reached the goal!");

      // Freeze all entities with a velocity
      const entitiesToFreeze = this.entityManager.queryEntities([
        VelocityComponent.name,
      ]);
      for (const entity of entitiesToFreeze) {
        if (!this.entityManager.hasComponent(entity, GuardianComponent.name)) {
          this.entityManager.addComponent(entity, new FrozenComponent());
        }
      }

      this.eventBus.publish("level-complete", {});
    }
  }
}

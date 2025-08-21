import { EntityManager } from "../core/EntityManager";
import { EventBus } from "../core/EventBus";
import { System } from "./System";
import { AssetManager } from "../managers/AssetManager";
// import { PlayerTagComponent } from "../components/PlayerTagComponent";
import { GoalComponent } from "../components/GoalComponent";
import { PositionComponent } from "../components/core/PositionComponent";
import { RenderComponent } from "../components/RenderComponent";
import { distance } from "../lib/utils";
import { FrozenComponent } from "../components/FrozenComponent";
import { GuardianConvergeComponent } from "../components/GuardianConvergeComponent";
// import { VelocityComponent } from "../components/core/VelocityComponent";

export class GoalSystem extends System {
  constructor(
    entityManager: EntityManager,
    eventBus: EventBus,
    canvas: HTMLCanvasElement,
    assetManager: AssetManager
  ) {
    super(entityManager, eventBus, canvas, assetManager);
  }

  /**
   * Pubishes level-complete event when player enters the goal
   */
  public update(): void {
    const player = this.entityManager.queryEntities(["PlayerTagComponent"])[0];
    const goal = this.entityManager.queryEntities(["GoalComponent"])[0];

    if (player === undefined || goal === undefined) {
      return;
    }

    const playerPosition = this.entityManager.getComponent(
      player,
      "PositionComponent"
    ) as PositionComponent;
    const playerRender = this.entityManager.getComponent(
      player,
      "RenderComponent"
    ) as RenderComponent;

    const goalPosition = this.entityManager.getComponent(
      goal,
      "PositionComponent"
    ) as PositionComponent;
    const goalRender = this.entityManager.getComponent(
      goal,
      "RenderComponent"
    ) as RenderComponent;
    const goalComponent = this.entityManager.getComponent(
      goal,
      "GoalComponent"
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
      console.log("Player has reached the goal!");

      // Freeze all entities with a velocity
      const entitiesToFreeze = this.entityManager.queryEntities([
        "VelocityComponent",
      ]);
      for (const entity of entitiesToFreeze) {
        if (!this.entityManager.hasComponent(entity, "GuardianComponent")) {
          this.entityManager.addComponent(entity, new FrozenComponent());
        }
      }

      const guardians = this.entityManager.queryEntities(["GuardianComponent"]);
      for (const guardian of guardians) {
        this.entityManager.addComponent(
          guardian,
          new GuardianConvergeComponent()
        );
      }

      this.eventBus.publish("level-complete", {});
    }
  }
}

import { gameConfig } from "../config/game-config";
// import { EntityManager } from "../managers/EntityManager";
import { System } from "./System";
import { SystemContext } from "../core/SystemContext";
import { GuardianComponent } from "../components/GuardianComponent";
import { PositionComponent } from "../components/core/PositionComponent";
import { FrozenComponent } from "../components/FrozenComponent";

export class GuardianSystem extends System {
  /**
   * Animates the opening, closing, and orbiting of the goals guardians.
   */
  public update(context: SystemContext): void {
    const { deltaTime } = context;
    const entities = this.entityManager.queryEntities([
      GuardianComponent.name,
      PositionComponent.name,
    ]);

    for (const entity of entities) {
      const guardian = this.entityManager.getComponent(
        entity,
        GuardianComponent.name
      ) as GuardianComponent;
      const position = this.entityManager.getComponent(
        entity,
        PositionComponent.name
      ) as PositionComponent;

      const goalPosition = this.entityManager.getComponent(
        guardian.goalId,
        PositionComponent.name
      ) as PositionComponent;

      if (guardian && position && goalPosition) {
        if (this.entityManager.hasComponent(entity, FrozenComponent.name)) {
          continue;
        }

        switch (guardian.state) {
          case "opening":
            guardian.distance += gameConfig.guardians.openSpeed * deltaTime;
            guardian.angle += guardian.speed * deltaTime;
            if (guardian.distance >= guardian.maxDistance) {
              guardian.distance = guardian.maxDistance;
              guardian.state = "orbiting";
            }
            break;
          case "closing":
            guardian.distance -= gameConfig.guardians.closeSpeed * deltaTime;
            guardian.angle += guardian.speed * deltaTime;
            if (guardian.distance <= guardian.initialDistance) {
              guardian.distance = guardian.initialDistance;
              guardian.state = "returned";
            }
            break;
          case "orbiting":
            guardian.angle += guardian.speed * deltaTime;
            break;
        }

        position.position.x =
          goalPosition.position.x +
          Math.cos(guardian.angle) * guardian.distance;
        position.position.y =
          goalPosition.position.y +
          Math.sin(guardian.angle) * guardian.distance;
      }
    }
  }
}

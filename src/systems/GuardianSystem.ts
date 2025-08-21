import { gameConfig } from "../config/game-config";
// import { EntityManager } from "../core/EntityManager";
import { System } from "./System";
import { SystemContext } from "../core/SystemContext";
import { GuardianComponent } from "../components/GuardianComponent";
import { PositionComponent } from "../components/core/PositionComponent";

export class GuardianSystem extends System {
  public update(context: SystemContext): void {
    const { deltaTime } = context;
    const entities = this.entityManager.queryEntities([
      "GuardianComponent",
      "PositionComponent",
    ]);

    for (const entity of entities) {
      const guardian = this.entityManager.getComponent(
        entity,
        "GuardianComponent"
      ) as GuardianComponent;
      const position = this.entityManager.getComponent(
        entity,
        "PositionComponent"
      ) as PositionComponent;

      const goalPosition = this.entityManager.getComponent(
        guardian.goalId,
        "PositionComponent"
      ) as PositionComponent;

      if (guardian && position && goalPosition) {
        if (
          this.entityManager.hasComponent(entity, "GuardianConvergeComponent")
        ) {
          guardian.distance -=
            gameConfig.guardians.convergenceSpeed * deltaTime;
          if (guardian.distance < 0) {
            guardian.distance = 0;
          }
        } else if (
          !this.entityManager.hasComponent(entity, "FrozenComponent")
        ) {
          guardian.angle += guardian.speed * deltaTime;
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

import { EntityManager, Entity } from "../managers/EntityManager";
import { PositionComponent } from "../components/core/PositionComponent";
import { RenderComponent } from "../components/RenderComponent";
import { GuardianComponent } from "../components/GuardianComponent";
import { VelocityComponent } from "../components/core/VelocityComponent";
import { Vector2 } from "../lib/Vector2";
import { gameConfig } from "../config/game-config";
import { ThemeManager } from "../managers/ThemeManager";

export function createGuardian(
  entityManager: EntityManager,
  goal: Entity,
  distance: number,
  angle: number,
  maxDistance?: number,
  themeManager?: ThemeManager
): Entity {
  const guardian = entityManager.createEntity();
  const colors = themeManager!.getThemeColors();

  const goalPosition = entityManager.getComponent(
    goal,
    PositionComponent.name
  ) as PositionComponent;

  const position = new PositionComponent(
    goalPosition.position.x + Math.cos(angle) * distance,
    goalPosition.position.y + Math.sin(angle) * distance
  );

  entityManager.addComponent(guardian, position);
  entityManager.addComponent(
    guardian,
    new VelocityComponent(new Vector2(0, 0))
  );
  entityManager.addComponent(
    guardian,
    new RenderComponent({
      color: colors.wall,
      radius: gameConfig.guardians.radius,
      opacity: 0.8,
    })
  );
  const guardianComponent = new GuardianComponent(
    goal,
    distance,
    angle,
    gameConfig.guardians.speed
  );

  if (maxDistance) {
    guardianComponent.maxDistance = maxDistance;
  }

  entityManager.addComponent(guardian, guardianComponent);

  return guardian;
}

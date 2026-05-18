import { IGameContext } from "../core/GameContext";
import { Entity } from "../managers/EntityManager";
import { LevelSetup } from "../types/level-setup";
import { levels } from "../config/ecs/level-configs";
import { createEntityFromConfig } from "../entity-factories/createEntity";
import { createGuardian } from "../entity-factories/createGuardian";
import { gameConfig } from "../config/game-config";
import { WallComponent } from "../components/wall/WallComponent";
import { PositionComponent } from "../components/core/PositionComponent";
import { Vector2 } from "../lib/Vector2";
import { TextComponent } from "../components";
import { RenderComponent } from "../components";
import { logger } from "../lib/logger";

export class LevelManager {
  private context: IGameContext;
  public currentLevel = 0;

  constructor(context: IGameContext) {
    this.context = context;
  }

  public nextLevel(): void {
    this.currentLevel++;
  }

  public loadLevelSetup(): LevelSetup | null {
    logger.info("Loading level setup...");
    const levelConfig = levels[this.currentLevel];
    if (!levelConfig) {
      console.error("Level not found:", this.currentLevel);
      return null;
    }

    const { entityManager, assetManager, audioSystem, canvas } = this.context;

    const particleEntities: Entity[] = [];
    let playerEntity: Entity;
    let goalEntity: Entity;
    const guardianEntities: Entity[] = [];

    // Create player
    if (levelConfig.player) {
      playerEntity = createEntityFromConfig(
        entityManager,
        assetManager,
        levelConfig.player,
        canvas.width,
        canvas.height
      );
    } else {
      console.error("Player config is missing for the current level");
      return null;
    }

    // Create goal
    if (levelConfig.goal) {
      goalEntity = createEntityFromConfig(
        entityManager,
        assetManager,
        levelConfig.goal,
        canvas.width,
        canvas.height
      );
    } else {
      console.error("Goal config is missing for the current level");
      return null;
    }

    // Create guardians
    if (levelConfig.guardians && goalEntity) {
      const guardianCount = levelConfig.guardians.count;
      const spaceBetween = 1 / guardianCount;
      let angle = 0;
      for (let i = 0; i < guardianCount; i++) {
        const goalRender = entityManager.getComponent(
          goalEntity,
          "RenderComponent"
        ) as RenderComponent;
        const initialDistance = gameConfig.guardians.radius;
        const maxDistance =
          goalRender.radius + gameConfig.guardians.orbitRadius;
        const guardian = createGuardian(
          entityManager,
          goalEntity,
          initialDistance,
          angle * Math.PI * 2,
          maxDistance,
          this.context.themeSystem
        );
        guardianEntities.push(guardian);
        angle += spaceBetween;
      }
    }

    // Create particles
    if (levelConfig.particles) {
      for (const particleConfig of levelConfig.particles) {
        const particle = createEntityFromConfig(
          entityManager,
          assetManager,
          particleConfig,
          canvas.width,
          canvas.height
        );
        particleEntities.push(particle);
      }
    }

    // Play music
    if (levelConfig.music) {
      audioSystem.playMusic(levelConfig.music);
    }

    const wallEntity = entityManager.createEntity();
    entityManager.addComponent(wallEntity, new WallComponent());
    entityManager.addComponent(
      wallEntity,
      new PositionComponent(new Vector2(0, 0))
    );

    const startMessageEntity = entityManager.createEntity();
    entityManager.addComponent(
      startMessageEntity,
      new PositionComponent(new Vector2(canvas.width / 2, canvas.height - 200))
    );
    entityManager.addComponent(
      startMessageEntity,
      new TextComponent(
        gameConfig.ui.startMessage,
        gameConfig.ui.startFont,
        this.context.themeSystem.getThemeColors().primary
      )
    );

    return {
      wallEntity,
      startMessageEntity,
      particleEntities,
      playerEntity,
      goalEntity,
      guardianEntities,
    };
  }
}

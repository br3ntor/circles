import { IGameContext } from "../core/GameContext";
import { Entity } from "./EntityManager";
import { levels } from "../config/ecs/level-configs";
import { createEntityFromConfig } from "../entity-factories/createEntity";
import { createGuardian } from "../entity-factories/createGuardian";
import { gameConfig } from "../config/game-config";
import { WallComponent } from "../components/wall/WallComponent";
import { PositionComponent } from "../components/core/PositionComponent";
import { Vector2 } from "../lib/Vector2";
import { TextComponent, RenderComponent } from "../components";
import { Game } from "../game";
import { logger } from "../lib/logger";

export class LevelManager {
  private context: IGameContext;
  private game: Game;
  public currentLevel = 0;

  private wallEntity: Entity | null = null;
  private startMessageEntity: Entity | null = null;
  private playerEntity: Entity | null = null;
  private goalEntity: Entity | null = null;
  private guardianEntities: Entity[] = [];
  private particleEntities: Entity[] = [];

  constructor(context: IGameContext, game: Game) {
    this.context = context;
    this.game = game;
  }

  public nextLevel(): void {
    this.currentLevel++;
  }

  public loadLevel(levelIndex: number): void {
    logger.info("Loading level setup...");
    const levelConfig = levels[levelIndex];
    if (!levelConfig) {
      console.error("Level not found:", levelIndex);
      return;
    }

    this.cleanupPreGame();
    this.cleanupGameplay();

    const { entityManager, assetManager, audioManager, canvas, themeManager } =
      this.context;

    // Create player
    if (levelConfig.player) {
      this.playerEntity = createEntityFromConfig(
        entityManager,
        assetManager,
        levelConfig.player,
        canvas.width,
        canvas.height
      );
    } else {
      console.error("Player config is missing for the current level");
      return;
    }

    // Create goal
    if (levelConfig.goal) {
      this.goalEntity = createEntityFromConfig(
        entityManager,
        assetManager,
        levelConfig.goal,
        canvas.width,
        canvas.height
      );
    } else {
      console.error("Goal config is missing for the current level");
      return;
    }

    // Create guardians
    if (levelConfig.guardians && this.goalEntity) {
      const guardianCount = levelConfig.guardians.count;
      const spaceBetween = 1 / guardianCount;
      let angle = 0;
      for (let i = 0; i < guardianCount; i++) {
        const goalRender = entityManager.getComponent(
          this.goalEntity,
          "RenderComponent"
        ) as RenderComponent;
        const initialDistance = gameConfig.guardians.radius;
        const maxDistance =
          goalRender.radius + gameConfig.guardians.orbitRadius;
        const guardian = createGuardian(
          entityManager,
          this.goalEntity,
          initialDistance,
          angle * Math.PI * 2,
          maxDistance,
          themeManager
        );
        this.guardianEntities.push(guardian);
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
        this.particleEntities.push(particle);
      }
    }

    // Play music
    if (levelConfig.music) {
      audioManager.playMusic(levelConfig.music);
    }

    // Create wall
    this.wallEntity = entityManager.createEntity();
    entityManager.addComponent(this.wallEntity, new WallComponent());
    entityManager.addComponent(
      this.wallEntity,
      new PositionComponent(new Vector2(0, 0))
    );

    // Create start message
    this.startMessageEntity = entityManager.createEntity();
    entityManager.addComponent(
      this.startMessageEntity,
      new PositionComponent(
        new Vector2(canvas.width / 2, canvas.height - 200)
      )
    );
    entityManager.addComponent(
      this.startMessageEntity,
      new TextComponent(
        gameConfig.ui.startMessage,
        gameConfig.ui.startFont,
        themeManager.getThemeColors().primary
      )
    );
  }

  public cleanupPreGame(): void {
    const { entityManager } = this.context;
    if (this.wallEntity) {
      entityManager.destroyEntity(this.wallEntity);
      this.wallEntity = null;
    }
    if (this.startMessageEntity) {
      entityManager.destroyEntity(this.startMessageEntity);
      this.startMessageEntity = null;
    }
  }

  public cleanupGameplay(): void {
    const { entityManager } = this.context;
    if (this.playerEntity) {
      entityManager.destroyEntity(this.playerEntity);
      this.playerEntity = null;
    }
    if (this.goalEntity) {
      entityManager.destroyEntity(this.goalEntity);
      this.goalEntity = null;
    }
    for (const entity of this.guardianEntities) {
      entityManager.destroyEntity(entity);
    }
    this.guardianEntities = [];
    for (const entity of this.particleEntities) {
      entityManager.destroyEntity(entity);
    }
    this.particleEntities = [];
  }

  public cleanupAll(): void {
    this.game.cleanup();
    this.wallEntity = null;
    this.startMessageEntity = null;
    this.playerEntity = null;
    this.goalEntity = null;
    this.guardianEntities = [];
    this.particleEntities = [];
  }

  public getPlayerEntity(): Entity | null {
    return this.playerEntity;
  }

  public getGoalEntity(): Entity | null {
    return this.goalEntity;
  }

  public getAllGuardianEntities(): Entity[] {
    return this.guardianEntities;
  }

  public getAllParticleEntities(): Entity[] {
    return this.particleEntities;
  }

  public getStartMessageEntity(): Entity | null {
    return this.startMessageEntity;
  }

  public getWallEntity(): Entity | null {
    return this.wallEntity;
  }
}

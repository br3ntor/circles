import { EntityManager, Entity } from "../managers/EntityManager";
import { AssetManager } from "../managers/AssetManager";
import { AudioSystem } from "../systems/AudioSystem";
import { ThemeSystem } from "../systems/ThemeSystem";
import { IGameContext } from "../core/GameContext";
import { Game } from "../game";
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

export class LevelSetupSystem {
  private game: Game;
  private entityManager: EntityManager;
  private assetManager: AssetManager;
  private audioSystem: AudioSystem;
  private themeSystem: ThemeSystem;
  private canvas: HTMLCanvasElement;

  public currentLevel = 0;

  private wallEntity: Entity | null = null;
  private startMessageEntity: Entity | null = null;
  private playerEntity: Entity | null = null;
  private goalEntity: Entity | null = null;
  private guardianEntities: Entity[] = [];
  private particleEntities: Entity[] = [];

  constructor(context: IGameContext, game: Game) {
    this.game = game;
    this.entityManager = context.entityManager;
    this.assetManager = context.assetManager;
    this.audioSystem = context.audioSystem;
    this.themeSystem = context.themeSystem;
    this.canvas = context.canvas;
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

    // Create player
    if (levelConfig.player) {
      this.playerEntity = createEntityFromConfig(
        this.entityManager,
        this.assetManager,
        levelConfig.player,
        this.canvas.width,
        this.canvas.height
      );
    } else {
      console.error("Player config is missing for the current level");
      return;
    }

    // Create goal
    if (levelConfig.goal) {
      this.goalEntity = createEntityFromConfig(
        this.entityManager,
        this.assetManager,
        levelConfig.goal,
        this.canvas.width,
        this.canvas.height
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
        const goalRender = this.entityManager.getComponent(
          this.goalEntity,
          "RenderComponent"
        ) as RenderComponent;
        const initialDistance = gameConfig.guardians.radius;
        const maxDistance =
          goalRender.radius + gameConfig.guardians.orbitRadius;
        const guardian = createGuardian(
          this.entityManager,
          this.goalEntity,
          initialDistance,
          angle * Math.PI * 2,
          maxDistance,
          this.themeSystem
        );
        this.guardianEntities.push(guardian);
        angle += spaceBetween;
      }
    }

    // Create particles
    if (levelConfig.particles) {
      for (const particleConfig of levelConfig.particles) {
        const particle = createEntityFromConfig(
          this.entityManager,
          this.assetManager,
          particleConfig,
          this.canvas.width,
          this.canvas.height
        );
        this.particleEntities.push(particle);
      }
    }

    // Play music
    if (levelConfig.music) {
      this.audioSystem.playMusic(levelConfig.music);
    }

    // Create wall
    this.wallEntity = this.entityManager.createEntity();
    this.entityManager.addComponent(this.wallEntity, new WallComponent());
    this.entityManager.addComponent(
      this.wallEntity,
      new PositionComponent(new Vector2(0, 0))
    );

    // Create start message
    this.startMessageEntity = this.entityManager.createEntity();
    this.entityManager.addComponent(
      this.startMessageEntity,
      new PositionComponent(
        new Vector2(this.canvas.width / 2, this.canvas.height - 200)
      )
    );
    this.entityManager.addComponent(
      this.startMessageEntity,
      new TextComponent(
        gameConfig.ui.startMessage,
        gameConfig.ui.startFont,
        this.themeSystem.getThemeColors().primary
      )
    );
  }

  public cleanupPreGame(): void {
    if (this.wallEntity) {
      this.entityManager.destroyEntity(this.wallEntity);
      this.wallEntity = null;
    }
    if (this.startMessageEntity) {
      this.entityManager.destroyEntity(this.startMessageEntity);
      this.startMessageEntity = null;
    }
  }

  public cleanupGameplay(): void {
    if (this.playerEntity) {
      this.entityManager.destroyEntity(this.playerEntity);
      this.playerEntity = null;
    }
    if (this.goalEntity) {
      this.entityManager.destroyEntity(this.goalEntity);
      this.goalEntity = null;
    }
    for (const entity of this.guardianEntities) {
      this.entityManager.destroyEntity(entity);
    }
    this.guardianEntities = [];
    for (const entity of this.particleEntities) {
      this.entityManager.destroyEntity(entity);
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

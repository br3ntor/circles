import { IGameContext } from "../core/GameContext";
import { Entity, EntityManager } from "./EntityManager";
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
import { distance } from "../lib/utils";
import { EntityConfig } from "../entity-factories/types";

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
      const goalPos = this.goalEntity
        ? entityManager.getComponent<PositionComponent>(
            this.goalEntity,
            PositionComponent.name
          )?.position
        : null;
      const goalRadius = this.goalEntity
        ? entityManager.getComponent<RenderComponent>(
            this.goalEntity,
            RenderComponent.name
          )?.radius ?? 0
        : 0;

      const placed: { x: number; y: number; radius: number }[] = [];

      for (const particleConfig of levelConfig.particles) {
        const posConfig = particleConfig.components?.PositionComponent as
          | { x?: unknown; y?: unknown }
          | undefined;
        const isDynamic =
          posConfig &&
          (typeof posConfig.x === "function" ||
            typeof posConfig.y === "function");

        if (isDynamic && goalPos) {
          const entity = this.placeParticleWithoutOverlap(
            entityManager,
            canvas,
            particleConfig,
            goalPos,
            goalRadius,
            placed
          );
          this.particleEntities.push(entity);
        } else {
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

  private placeParticleWithoutOverlap(
    entityManager: EntityManager,
    canvas: HTMLCanvasElement,
    particleConfig: EntityConfig,
    goalPos: Vector2,
    goalRadius: number,
    placed: { x: number; y: number; radius: number }[]
  ): Entity {
    const entity = createEntityFromConfig(
      entityManager,
      this.context.assetManager,
      particleConfig,
      canvas.width,
      canvas.height
    );

    const render = entityManager.getComponent<RenderComponent>(
      entity,
      RenderComponent.name
    );
    if (!render) return entity;

    const radius = render.radius;
    const wallOffset = 105;

    let x = 0;
    let y = 0;
    let found = false;
    for (let retry = 0; retry < 100; retry++) {
      x =
        wallOffset +
        radius +
        Math.random() * (canvas.width - 2 * (wallOffset + radius));
      y =
        wallOffset +
        radius +
        Math.random() * (canvas.height - 2 * (wallOffset + radius));
      if (this.isValidPosition(x, y, radius, goalPos, goalRadius, placed)) {
        found = true;
        break;
      }
    }

    if (!found) {
      logger.warn("Not enough space for particle, placing at random position");
    }

    const position = entityManager.getComponent<PositionComponent>(
      entity,
      PositionComponent.name
    );
    if (position) {
      position.position.x = x;
      position.position.y = y;
    }

    placed.push({ x, y, radius });
    return entity;
  }

  private isValidPosition(
    x: number,
    y: number,
    radius: number,
    goalPos: Vector2,
    goalRadius: number,
    placed: { x: number; y: number; radius: number }[]
  ): boolean {
    for (const p of placed) {
      const dist = distance(x, y, p.x, p.y);
      if (dist < radius + p.radius) return false;
    }
    const goalDist = distance(x, y, goalPos.x, goalPos.y);
    if (goalDist < radius + goalRadius + 10) return false;
    return true;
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

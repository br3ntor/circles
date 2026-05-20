import { Game } from "../game";
import { IGameContext } from "../core/GameContext";
import { Entity, EntityManager } from "../managers/EntityManager";
import { State } from "./State";
import { levels } from "../config/ecs/level-configs";
import { EntityConfig } from "../entity-factories/types";
import { createEntityFromConfig } from "../entity-factories/createEntity";
import { VelocityComponent } from "../components/core/VelocityComponent";
import { RenderComponent } from "../components/RenderComponent";

export abstract class MenuState extends State {
  protected static backgroundEntities: Entity[] = [];
  protected uiEntities: Entity[] = [];

  constructor(game: Game, context: IGameContext) {
    super(game, context);
  }

  public enter(previousStateName?: string | null): void {
    super.enter(previousStateName);
    const existingParticles = this.entityManager.queryEntities([
      VelocityComponent.name,
      RenderComponent.name,
    ]);
    if (existingParticles.length > 0) {
      MenuState.backgroundEntities = existingParticles;
    } else if (MenuState.backgroundEntities.length === 0) {
      this.loadBackground();
    }
    this.createUI();
  }

  public exit(): void {
    super.exit();
    this.cleanupUI();
  }

  public onResize(width: number, height: number): void {
    MenuState.cleanupBackground(this.entityManager);
    this.loadBackground();

    this.cleanupUI();
    this.createUI();
  }

  protected abstract createUI(): void;
  protected abstract cleanupUI(): void;

  protected loadBackground(): void {
    const level = levels[0];
    if (!level) return;

    level.particles.forEach((config: EntityConfig) => {
      if (config) {
        const canvas = this.context.canvas;
        const entity = createEntityFromConfig(
          this.entityManager,
          this.assetManager,
          config,
          canvas.width,
          canvas.height
        );
        MenuState.backgroundEntities.push(entity);
      }
    });
  }

  public static cleanupBackground(entityManager: EntityManager): void {
    MenuState.backgroundEntities.forEach((entity) => {
      entityManager.destroyEntity(entity);
    });
    MenuState.backgroundEntities = [];
  }
}

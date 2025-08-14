import { Game } from "../game";
import { Entity } from "../core/EntityManager";
import { State } from "./State";
import { levels } from "../config/ecs/level-configs";
import { EntityConfig } from "../entity-factories/types";
import { createEntityFromConfig } from "../entity-factories/createEntity";

export abstract class MenuState extends State {
  protected static backgroundEntities: Entity[] = [];
  protected static isLoaded = false;

  constructor(game: Game) {
    super(game);
  }

  public enter(): void {
    super.enter();
    if (!MenuState.isLoaded) {
      this.loadBackground();
      MenuState.isLoaded = true;
    }
  }

  protected loadBackground(): void {
    const level = levels[0];
    if (!level) return;

    level.particles.forEach((config: EntityConfig) => {
      if (config) {
        const entity = createEntityFromConfig(
          this.entityManager,
          this.assetManager,
          config
        );
        MenuState.backgroundEntities.push(entity);
      }
    });
  }

  public static cleanup(entityManager: any): void {
    MenuState.backgroundEntities.forEach((entity) => {
      entityManager.destroyEntity(entity);
    });
    MenuState.backgroundEntities = [];
    MenuState.isLoaded = false;
  }
}

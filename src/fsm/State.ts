import type { Game } from "../game";
import { AssetManager } from "../managers/AssetManager";
import { AudioSystem } from "../systems/AudioSystem";
import { EntityManager, Entity } from "../core/EntityManager";
import { EventBus } from "../core/EventBus";
import { ThemeSystem } from "../systems/ThemeSystem";

export abstract class State {
  protected game: Game;
  protected entityManager: EntityManager;
  protected eventBus: EventBus;
  protected audioSystem: AudioSystem;
  protected assetManager: AssetManager;
  protected themeManager: ThemeSystem;

  protected soundIconEntity!: Entity;
  protected themeIconEntity!: Entity;
  protected uiEntities: Entity[] = [];

  constructor(game: Game) {
    this.game = game;
    this.entityManager = game.getEntityManager();
    this.eventBus = game.getEventBus();
    this.audioSystem = game.getAudioSystem();
    this.assetManager = game.getAssetManager();
    this.themeManager = ThemeSystem.getInstance();
  }

  public enter(previousStateName?: string | null): void {}

  public exit(nextState?: string): void {}

  public abstract update(deltaTime: number, time: number): void;
  public draw(ctx: CanvasRenderingContext2D): void {}
  public handleInput(event: MouseEvent | KeyboardEvent): void {}
  public onResize(width: number, height: number): void {}
}

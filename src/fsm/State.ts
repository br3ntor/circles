import { IGameContext } from "../core/GameContext";
import { AssetManager } from "../managers/AssetManager";
import { AudioSystem } from "../systems/AudioSystem";
import { EntityManager, Entity } from "../managers/EntityManager";
import { EventBus } from "../core/EventBus";
import { ThemeSystem } from "../systems/ThemeSystem";
import { Game } from "../game";

export abstract class State {
  protected game: Game;
  protected context: IGameContext;
  protected entityManager: EntityManager;
  protected eventBus: EventBus;
  protected audioSystem: AudioSystem;
  protected assetManager: AssetManager;
  protected themeManager: ThemeSystem;

  protected soundIconEntity!: Entity;
  protected themeIconEntity!: Entity;
  protected uiEntities: Entity[] = [];

  constructor(game: Game, context: IGameContext) {
    this.game = game;
    this.context = context;
    this.entityManager = context.entityManager;
    this.eventBus = context.eventBus;
    this.audioSystem = context.audioSystem;
    this.assetManager = context.assetManager;
    this.themeManager = ThemeSystem.getInstance();
  }

  public enter(previousStateName?: string | null): void {}

  public exit(nextState?: string): void {}

  public abstract update(deltaTime: number, time: number): void;
  public draw(ctx: CanvasRenderingContext2D): void {}
  public handleInput(event: MouseEvent | KeyboardEvent): void {}
  public onResize(width: number, height: number): void {}
}

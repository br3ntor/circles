import { IGameContext } from "../core/GameContext";
import { AssetManager } from "../managers/AssetManager";
import { AudioManager } from "../managers/AudioManager";
import { EntityManager, Entity } from "../managers/EntityManager";
import { EventBus } from "../core/EventBus";
import { ThemeManager } from "../managers/ThemeManager";
import { Game } from "../game";

export abstract class State {
  protected game: Game;
  protected context: IGameContext;
  protected entityManager: EntityManager;
  protected eventBus: EventBus;
  protected audioManager: AudioManager;
  protected assetManager: AssetManager;
  protected themeManager: ThemeManager;

  protected soundIconEntity!: Entity;
  protected themeIconEntity!: Entity;

  constructor(game: Game, context: IGameContext) {
    this.game = game;
    this.context = context;
    this.entityManager = context.entityManager;
    this.eventBus = context.eventBus;
    this.audioManager = context.audioManager;
    this.assetManager = context.assetManager;
    this.themeManager = context.themeManager;
  }

  public enter(previousStateName?: string | null): void {}

  public exit(nextState?: string): void {}

  public abstract update(deltaTime: number, time: number): void;
  public draw(ctx: CanvasRenderingContext2D): void {}
  public handleInput(event: MouseEvent | KeyboardEvent): void {}
  public onResize(width: number, height: number): void {}
}

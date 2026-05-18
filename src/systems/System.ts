import { EntityManager } from "../managers/EntityManager";
import { EventBus } from "../core/EventBus";
import { SystemContext } from "../core/SystemContext";
import { AssetManager } from "../managers/AssetManager";
import { IGameContext } from "../core/GameContext";

export abstract class System {
  protected context: IGameContext;
  protected entityManager: EntityManager;
  protected eventBus: EventBus;
  protected canvas: HTMLCanvasElement;
  protected assetManager: AssetManager;

  constructor(context: IGameContext) {
    this.context = context;
    this.entityManager = context.entityManager;
    this.eventBus = context.eventBus;
    this.canvas = context.canvas;
    this.assetManager = context.assetManager;
  }

  public update(context: SystemContext): void {
    // Default implementation is to do nothing
  }

  public draw(context: SystemContext): void {
    // Default implementation is to do nothing
  }

  public dispose(): void {
    // Subclasses override to clean up subscriptions, timers, etc.
  }
}

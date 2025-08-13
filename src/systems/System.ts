import { EntityManager } from "../core/EntityManager";
import { EventBus } from "../core/EventBus";
import { SystemContext } from "../core/SystemContext";
import { AssetManager } from "../managers/AssetManager";

export abstract class System {
  protected entityManager: EntityManager;
  protected eventBus: EventBus;
  protected canvas: HTMLCanvasElement;
  protected assetManager: AssetManager;

  constructor(
    entityManager: EntityManager,
    eventBus: EventBus,
    canvas: HTMLCanvasElement,
    assetManager: AssetManager
  ) {
    this.entityManager = entityManager;
    this.eventBus = eventBus;
    this.canvas = canvas;
    this.assetManager = assetManager;
  }

  public update(context: SystemContext): void {
    // Default implementation is to do nothing
  }

  public draw(context: SystemContext): void {
    // Default implementation is to do nothing
  }
}

import { EntityManager } from "./EntityManager";
import { EventBus } from "./EventBus";
import { SystemContext } from "./SystemContext";

export abstract class System {
  protected entityManager: EntityManager;
  protected eventBus: EventBus;
  protected canvas: HTMLCanvasElement;

  constructor(
    entityManager: EntityManager,
    eventBus: EventBus,
    canvas: HTMLCanvasElement
  ) {
    this.entityManager = entityManager;
    this.eventBus = eventBus;
    this.canvas = canvas;
  }

  public update(context: SystemContext): void {
    // Default implementation is to do nothing
  }

  public draw(context: SystemContext): void {
    // Default implementation is to do nothing
  }
}

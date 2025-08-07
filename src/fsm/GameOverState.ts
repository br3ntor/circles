import { State } from "./State";
import { Game } from "../game";
import { EventBus } from "../systems/EventBus";
import { ChangeStateEvent } from "../events/GameEvents";
import { KeyDownEvent } from "../events/InputEvents";
import { Entity } from "../systems/EntityManager";
import { Vector2 } from "../lib/Vector2";

export class GameOverState extends State {
  private fadeAlpha = 0;

  constructor(
    game: Game,
    private eventBus: EventBus,
    collidedEntity: Entity,
    collisionPosition: Vector2
  ) {
    super(game);
  }

  public enter(): void {
    this.eventBus.subscribe("keyDown", this.handleKeyDown);
  }

  public exit(): void {
    this.eventBus.unsubscribe("keyDown", this.handleKeyDown);
  }

  public update(deltaTime: number, time: number): void {
    if (this.fadeAlpha < 1) {
      this.fadeAlpha += 0.01; // A simple fade-in speed
      this.fadeAlpha = Math.min(this.fadeAlpha, 1);
    }
  }

  private handleKeyDown = (event: KeyDownEvent) => {
    if (this.fadeAlpha >= 0.8) {
      this.eventBus.publish("changeState", new ChangeStateEvent("mainMenu"));
    }
  };
}

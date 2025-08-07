import { State } from "./State";
import { Game } from "../game";
import { EventBus } from "../systems/EventBus";
import { ChangeStateEvent } from "../events/GameEvents";
import { KeyDownEvent, ClickEvent } from "../events/InputEvents";

export class ReadyToStartState extends State {
  constructor(game: Game, private eventBus: EventBus) {
    super(game);
  }

  public enter(): void {
    this.eventBus.subscribe("keyDown", this.handleKeyDown);
    this.eventBus.subscribe("click", this.handleClick);
  }

  public exit(): void {
    this.eventBus.unsubscribe("keyDown", this.handleKeyDown);
    this.eventBus.unsubscribe("click", this.handleClick);
  }

  public update(deltaTime: number, time: number): void {
    //
  }

  private handleKeyDown = (event: KeyDownEvent) => {
    if (event.key === " " || event.key === "Space") {
      this.startGame();
    }
  };

  private handleClick = (event: ClickEvent) => {
    this.startGame();
  };

  private startGame(): void {
    this.eventBus.publish("changeState", new ChangeStateEvent("playing"));
  }
}

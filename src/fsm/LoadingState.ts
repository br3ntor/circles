import { State } from "./State";
import { Game } from "../game";
import { EventBus } from "../systems/EventBus";
import { ChangeStateEvent } from "../events/GameEvents";

export class LoadingState extends State {
  constructor(game: Game, private eventBus: EventBus) {
    super(game);
  }

  public enter(): void {
    this.eventBus.publish("changeState", new ChangeStateEvent("mainMenu"));
  }

  public update(deltaTime: number, time: number): void {
    //
  }
}

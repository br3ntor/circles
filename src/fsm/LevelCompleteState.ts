import { State } from "./State";
import { Game } from "../game";
import { EventBus } from "../systems/EventBus";
import { ChangeStateEvent } from "../events/GameEvents";

export class LevelCompleteState extends State {
  constructor(game: Game, private eventBus: EventBus) {
    super(game);
  }

  public enter(): void {
    this.eventBus.publish("playSound", { name: "level-complete" });
    // TODO: Add logic to determine if this is the last level
    this.eventBus.publish("changeState", new ChangeStateEvent("transition"));
  }

  public update(deltaTime: number, time: number): void {
    //
  }
}

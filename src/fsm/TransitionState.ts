import { State } from "./State";
import { Game } from "../game";
import { ChangeStateEvent } from "../events/GameEvents";

export class TransitionState extends State {
  constructor(game: Game) {
    super(game);
  }

  public enter(): void {
    super.enter();
    // For now, we'll just transition directly to the ready state.
    // The iris wipe transition can be re-implemented later as a system.
    this.eventBus.publish("changeState", new ChangeStateEvent("readyToStart"));
  }

  public update(deltaTime: number, time: number): void {
    //
  }
}

import type { State } from "./State";
import { logger } from "../lib/logger";

export class StateMachine {
  private _currentState: State | null = null;
  public currentStateName: string | null = null;

  public get currentState(): State | null {
    return this._currentState;
  }

  public transitionTo(newState: State, newStateName: string): void {
    logger.info("Entered:", newStateName);
    const previousStateName = this.currentStateName;
    if (this._currentState) {
      this._currentState.exit(newStateName);
    }
    this._currentState = newState;
    this.currentStateName = newStateName;
    this._currentState.enter(previousStateName);
  }

  public update(deltaTime: number, time: number): void {
    if (this._currentState) {
      this._currentState.update(deltaTime, time);
    }
  }

  public draw(ctx: CanvasRenderingContext2D): void {
    if (this._currentState) {
      this._currentState.draw(ctx);
    }
  }
}

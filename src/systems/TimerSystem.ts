import { Timer } from "../lib/Timer";
import { System } from "./System";

export class TimerSystem extends System {
  private timer = new Timer();

  public startTimer(): void {
    this.timer = new Timer();
  }

  public getElapsedTime(): number {
    return this.timer.getElapsedTime();
  }
}

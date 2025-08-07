export class Timer {
  private startTime: number;
  private elapsedTime = 0;

  constructor() {
    this.startTime = performance.now();
  }

  public getElapsedTime(): number {
    this.elapsedTime = (performance.now() - this.startTime) / 1000;
    return this.elapsedTime;
  }
}

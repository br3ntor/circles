export class ScoreCalculator {
  private score = 0;
  private totalTime = 0;

  constructor() {}

  public setTotalTime(time: number): void {
    this.totalTime = time;
  }

  public getTotalTime(): number {
    return this.totalTime;
  }

  public calculateScore(): number {
    // This is a placeholder. In a real game, you'd have a more complex scoring algorithm.
    this.score = Math.floor(10000 / (this.totalTime + 1));
    return this.score;
  }
}

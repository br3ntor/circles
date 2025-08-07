export class ScoreSystem {
  private static instance: ScoreSystem;
  private score = 0;
  private totalTime = 0;

  private constructor() {}

  public static getInstance(): ScoreSystem {
    if (!ScoreSystem.instance) {
      ScoreSystem.instance = new ScoreSystem();
    }
    return ScoreSystem.instance;
  }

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

export class TimeManager {
  private lastTime = 0;
  private _deltaTime = 0;
  private _timeScale = 1;

  public get deltaTime(): number {
    return this._deltaTime * this._timeScale;
  }

  public get unscaledDeltaTime(): number {
    return this._deltaTime;
  }

  public get timeScale(): number {
    return this._timeScale;
  }

  public set timeScale(value: number) {
    this._timeScale = value;
  }

  public update(time: number): void {
    if (this.lastTime > 0) {
      this._deltaTime = (time - this.lastTime) / 1000; // convert to seconds
    }
    this.lastTime = time;
  }

  public reset(): void {
    this.lastTime = performance.now();
    this._deltaTime = 0;
  }
}

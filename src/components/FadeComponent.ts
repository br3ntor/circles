export class FadeComponent {
  static get name() { return "FadeComponent"; }
  public duration: number;
  public fadeDirection: "in" | "out";
  public elapsedTime: number = 0;
  public onComplete?: () => void;
  public persist: boolean;

  constructor(
    duration: number,
    fadeDirection: "in" | "out",
    onComplete?: () => void,
    persist: boolean = false
  ) {
    this.duration = duration;
    this.fadeDirection = fadeDirection;
    this.onComplete = onComplete;
    this.persist = persist;
  }

  get alpha(): number {
    const progress = Math.min(this.elapsedTime / this.duration, 1);
    return this.fadeDirection === "out" ? progress : 1 - progress;
  }
}

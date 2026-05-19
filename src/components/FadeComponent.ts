export class FadeComponent {
  static get name() {
    return "FadeComponent";
  }
  public duration: number;
  public fadeDirection: "in" | "out";
  public elapsedTime: number = 0;
  public persist: boolean;

  constructor(
    duration: number,
    fadeDirection: "in" | "out",
    persist: boolean = false
  ) {
    this.duration = duration;
    this.fadeDirection = fadeDirection;
    this.persist = persist;
  }
}

import { Vector2 } from "../lib/Vector2";

export class TransitionComponent {
  static get name() {
    return "TransitionComponent";
  }

  public isTransitioning = false;
  public transitionRadius = 0;
  public direction: "in" | "out" = "in";
  public center: Vector2;
  public maxRadius: number;

  constructor(canvasWidth: number, canvasHeight: number) {
    this.center = new Vector2(0, 0);
    this.maxRadius = Math.max(canvasWidth, canvasHeight) * 1.5;
  }
}

import { Vector2 } from "../../lib/Vector2";

export class PositionComponent {
  static get name() { return "PositionComponent"; }
  public position: Vector2;
  constructor(x: number | Vector2, y?: number) {
    if (x instanceof Vector2) {
      this.position = x;
    } else {
      this.position = new Vector2(x, y!);
    }
  }
}

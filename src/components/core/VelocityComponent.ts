import { Vector2 } from "../../lib/Vector2";

export class VelocityComponent {
  static get name() { return "VelocityComponent"; }
  constructor(public velocity: Vector2, public mass: number = 1) {}
}

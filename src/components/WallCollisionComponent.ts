import { WallBehaviorMode } from "../config/ecs/types";

export class WallCollisionComponent {
  constructor(public mode: WallBehaviorMode = "collide") {}
}

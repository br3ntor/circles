import { IGameObject } from "../game-objects";
import { IBehavior } from "../managers/BehaviorManager";

export type CollisionBehaviorMode = "none" | "repel" | "resolve";

export class CollisionBehavior implements IBehavior<IGameObject> {
  mode: CollisionBehaviorMode;

  constructor(mode: CollisionBehaviorMode = "resolve") {
    this.mode = mode;
  }

  update(gameObject: IGameObject): void {
    // Collision detection and resolution is now handled by the central CollisionManager
    // This method is kept for interface compliance but doesn't need to do anything
  }

  /**
   * Get the current collision mode for this behavior
   */
  getMode(): CollisionBehaviorMode {
    return this.mode;
  }

  /**
   * Set the collision mode
   */
  setMode(mode: CollisionBehaviorMode): void {
    this.mode = mode;
  }

  /**
   * Check if this behavior should participate in collision resolution
   */
  isActive(): boolean {
    return this.mode !== "none";
  }
}

import { Vector2 } from "../game-objects/Vector2.js";
import { IGameObject } from "../game-objects/types";
import { CollisionBehaviorMode } from "../particle-behaviors/CollisionBehavior.js";

export interface IBehavior<T> {
  update(target: T, deltaTime: number, time: number): void;
  handleCollision?(
    target: T,
    other: IGameObject,
    position: Vector2,
    otherPosition: Vector2
  ): CollisionBehaviorMode | void;
}

export class BehaviorManager<T> {
  private behaviors: IBehavior<T>[] = [];

  addBehavior(behavior: IBehavior<T>) {
    this.behaviors.push(behavior);
  }

  removeBehavior(behavior: IBehavior<T>) {
    const index = this.behaviors.indexOf(behavior);
    if (index !== -1) {
      this.behaviors.splice(index, 1);
    }
  }

  findBehavior(predicate: (behavior: IBehavior<T>) => boolean) {
    return this.behaviors.find(predicate);
  }

  update(target: T, deltaTime: number, time: number) {
    for (const behavior of this.behaviors) {
      behavior.update(target, deltaTime, time);
    }
  }

  handleCollision(
    target: T,
    other: IGameObject,
    position: Vector2,
    otherPosition: Vector2
  ): CollisionBehaviorMode | "none" {
    let collisionMode: CollisionBehaviorMode | "none" = "none";
    for (const behavior of this.behaviors) {
      if (behavior.handleCollision) {
        const result = behavior.handleCollision(
          target,
          other,
          position,
          otherPosition
        );
        if (result && result !== "none") {
          collisionMode = result;
        }
      }
    }
    return collisionMode;
  }
}

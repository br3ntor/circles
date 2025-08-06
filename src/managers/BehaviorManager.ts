import { Vector2 } from "../game-objects/Vector2";
export interface IBehavior<T> {
  update(target: T, deltaTime: number, time: number): void;
  handleCollision?(
    target: T,
    other: any,
    position: Vector2,
    otherPosition: Vector2
  ): void;
}

export class BehaviorManager<T> {
  private _behaviors: IBehavior<T>[] = [];

  public get behaviors(): IBehavior<T>[] {
    return this._behaviors;
  }

  addBehavior(behavior: IBehavior<T>) {
    this._behaviors.push(behavior);
  }

  removeBehavior(behavior: IBehavior<T>) {
    const index = this._behaviors.indexOf(behavior);
    if (index !== -1) {
      this._behaviors.splice(index, 1);
    }
  }

  findBehavior(predicate: (behavior: IBehavior<T>) => boolean) {
    return this._behaviors.find(predicate);
  }

  update(target: T, deltaTime: number, time: number) {
    for (const behavior of this._behaviors) {
      behavior.update(target, deltaTime, time);
    }
  }
}

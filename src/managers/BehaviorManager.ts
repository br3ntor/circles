export interface IBehavior<T> {
  update(target: T, deltaTime: number, time: number): void;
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
}

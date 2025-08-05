import { ParticleEmitter } from "../particle-emitters/ParticleEmitter";
import { Vector2 } from "../game-objects/Vector2";
import { EmitterBehavior } from "./types";

/**
 * @class PathBehavior
 * @description Moves the emitter's position along a predefined path.
 */
export class PathBehavior implements EmitterBehavior {
  private path: Vector2[];
  private speed: number;
  private targetIndex: number;

  constructor(path: Vector2[], speed: number) {
    this.path = path;
    this.speed = speed;
    this.targetIndex = 1;
  }

  update(emitter: ParticleEmitter, deltaTime: number): void {
    if (this.path.length < 2) {
      return;
    }

    const targetPosition = this.path[this.targetIndex];
    const direction = targetPosition.subtract(emitter.position).normalize();
    emitter.position = emitter.position.add(
      direction.multiply(this.speed * deltaTime)
    );

    if (emitter.position.distanceTo(targetPosition) < 1) {
      this.targetIndex = (this.targetIndex + 1) % this.path.length;
    }
  }
}

import { Emitter, EmitterConfig } from "../particle-emitters/types";
import { PatternEmitter } from "../particle-emitters/PatternEmitter";

/**
 * Manages all active particle emitters in the game.
 */
export class EmitterManager {
  private emitters: Emitter[] = [];
  private emittersToFire: Map<Emitter, { rate: number; timer: number }> =
    new Map();

  /**
   * Adds a new emitter to the manager.
   * @param emitter The emitter instance to add.
   */
  addEmitter(emitter: Emitter): void {
    this.emitters.push(emitter);
    const config = emitter.config as EmitterConfig;

    if (emitter instanceof PatternEmitter) {
      // If it's a one-shot, fire immediately.
      if (!config.rate) {
        emitter.emit();
      } else {
        // Otherwise, schedule it for repeated firing.
        this.emittersToFire.set(emitter, { rate: config.rate, timer: 0 });
      }
    }
  }

  /**
   * Updates all active emitters and removes any that are finished.
   * This should be called once per game loop.
   * @param deltaTime The time elapsed since the last frame, in seconds.
   */
  update(deltaTime: number, time: number): void {
    // Handle scheduled pattern emissions
    for (const [emitter, schedule] of this.emittersToFire.entries()) {
      schedule.timer += deltaTime;
      const emissionInterval = 1 / schedule.rate;
      if (schedule.timer >= emissionInterval) {
        (emitter as PatternEmitter).emit();
        schedule.timer -= emissionInterval;
      }
    }

    // Update all emitters and filter out the finished ones
    this.emitters = this.emitters.filter((emitter) => {
      emitter.update(deltaTime, time);
      const isFinished = emitter.isFinished();
      if (isFinished) {
        this.emittersToFire.delete(emitter);
      }
      return !isFinished;
    });
  }

  /**
   * Returns all active emitters.
   * @returns An array of all active emitters.
   * */
  getEmitters(): Emitter[] {
    return this.emitters;
  }

  /**
   * Clears all emitters from the manager.
   */
  clear(): void {
    this.emitters = [];
    this.emittersToFire.clear();
  }

  initialEmit(): void {
    for (const emitter of this.emitters) {
      if (emitter instanceof PatternEmitter) {
        emitter.emit();
      }
    }
    this.stopAll();
  }

  stopAll(): void {
    for (const emitter of this.emitters) {
      emitter.stop();
    }
  }

  startAll(): void {
    for (const emitter of this.emitters) {
      emitter.start();
    }
  }
}

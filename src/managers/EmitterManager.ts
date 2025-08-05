import { Emitter } from "../particle-emitters/types";

/**
 * Manages all active particle emitters in the game.
 */
export class EmitterManager {
  private emitters: Emitter[] = [];

  /**
   * Adds a new emitter to the manager.
   * @param emitter The emitter instance to add.
   */
  addEmitter(emitter: Emitter): void {
    this.emitters.push(emitter);
  }

  /**
   * Updates all active emitters and removes any that are finished.
   * This should be called once per game loop.
   * @param deltaTime The time elapsed since the last frame, in seconds.
   */
  update(deltaTime: number, time: number): void {
    // Update all emitters and filter out the finished ones
    this.emitters = this.emitters.filter((emitter) => {
      emitter.update(deltaTime, time);
      return !emitter.isFinished();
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
  }
}

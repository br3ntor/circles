import { ParticleEmitter } from "../particle-emitters/ParticleEmitter";

/**
 * Defines the contract for all emitter behaviors.
 * Emitter behaviors modify the properties of an emitter over time.
 */
export interface EmitterBehavior {
  /**
   * Called every frame to update the emitter's properties.
   * @param emitter The emitter to modify.
   * @param deltaTime The time elapsed since the last frame, in seconds.
   */
  update(emitter: ParticleEmitter, deltaTime: number, time: number): void;
}

import { ParticleEmitter } from "../particle-emitters/ParticleEmitter";
import { EmitterBehavior } from "./types";

/**
 * @class SweepBehavior
 * @description Modifies the emitter's angle over time, creating a sweeping arc of particles.
 */
export class SweepBehavior implements EmitterBehavior {
  private sweepSpeed: number;

  constructor(sweepSpeed: number) {
    this.sweepSpeed = sweepSpeed;
  }

  update(emitter: ParticleEmitter, deltaTime: number): void {
    if (emitter.config.type === "particle") {
      const config = emitter.config;
      if (typeof config.angle === "number") {
        config.angle += this.sweepSpeed * deltaTime;
        if (config.angle > 1) {
          config.angle -= 1;
        }
      }
    }
  }
}

import { ParticleEmitter } from "../particle-emitters/ParticleEmitter";
import { EmitterBehavior } from "./types";

/**
 * @class PulseBehavior
 * @description Varies the emitter's rate over time, creating a pulsing or bursting effect.
 */
export class PulseBehavior implements EmitterBehavior {
  private pulseSpeed: number;
  private minRate: number;
  private maxRate: number;

  constructor(pulseSpeed: number, minRate: number, maxRate: number) {
    this.pulseSpeed = pulseSpeed;
    this.minRate = minRate;
    this.maxRate = maxRate;
  }

  update(emitter: ParticleEmitter, deltaTime: number, time: number): void {
    if (emitter.config.type === "particle") {
      const config = emitter.config;
      const pulse = (Math.sin(time * this.pulseSpeed) + 1) / 2; // Varies between 0 and 1
      config.rate = this.minRate + (this.maxRate - this.minRate) * pulse;
    }
  }
}

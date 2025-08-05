import { ParticleEmitter } from "./ParticleEmitter";
import { Particle } from "../game-objects";
import type { PatternEmitterConfig } from "./types";
import { ParticleManager } from "../managers/ParticleManager";
import { IPattern } from "../particle-patterns/types";

/**
 * @class PatternEmitter
 * @description Creates a burst of particles in a predefined pattern. This emitter is a "one-shot" emitter by default,
 * but can be configured to fire on a timer. It is designed to replace the old ParticlePattern system.
 */
export class PatternEmitter extends ParticleEmitter {
  private pattern: IPattern;
  private patternConfig: any;
  private hasFired: boolean = false;
  private createdParticles: Particle[] = [];

  constructor(
    particleManager: ParticleManager,
    config: PatternEmitterConfig,
    pattern: IPattern
  ) {
    super(particleManager, config);
    this.pattern = pattern;
    this.patternConfig = config.patternConfig;
  }

  update(deltaTime: number, time: number): void {
    if (!this.hasFired) {
      this.emit();
      this.hasFired = true;
    }
    // After the initial burst, the emitter can be removed if it has no duration
    if (!this.config.duration) {
      this.aliveTimer = Infinity;
    } else {
      super.update(deltaTime, time);
    }
  }

  emit(): void {
    const behaviors = this.particleManager.createBehaviorsFromConfig(
      this.config.particleOptions.behaviors
    );
    this.createdParticles = this.pattern.create(
      {
        behaviors,
        options: this.config.particleOptions,
        canvas: this.particleManager.canvas,
        goal: this.particleManager.goal,
        particleCount: this.patternConfig.count,
      },
      this.patternConfig
    );
    this.createdParticles.forEach((p) => this.particleManager.addParticle(p));
  }
}

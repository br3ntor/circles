import { Vector2 } from "../game-objects/Vector2";
import { Emitter, EmitterConfig } from "./types";
import { Particle } from "../game-objects/Particle";
import { ParticleManager } from "../managers/ParticleManager";

/**
 * A unified emitter that can be configured to create a variety of effects.
 */
export class UnifiedEmitter implements Emitter {
  public position: Vector2;
  private particleManager: ParticleManager;
  private config: EmitterConfig;

  private emissionTimer: number = 0;
  private aliveTimer: number = 0;
  private rate: number; // particles per second

  constructor(particleManager: ParticleManager, config: EmitterConfig) {
    this.particleManager = particleManager;
    this.config = config;
    this.position = new Vector2(config.position.x, config.position.y);
    this.rate = config.rate;
  }

  update(deltaTime: number): void {
    this.aliveTimer += deltaTime;
    this.emissionTimer += deltaTime;

    const emissionInterval = 1 / this.rate;

    while (this.emissionTimer >= emissionInterval) {
      this.emitParticle();
      this.emissionTimer -= emissionInterval;
    }
  }

  isFinished(): boolean {
    if (this.config.duration) {
      return this.aliveTimer >= this.config.duration;
    }
    // If no duration is set, it runs indefinitely
    return false;
  }

  private emitParticle(): void {
    const behaviors = this.particleManager.createBehaviorsFromConfig(
      this.config.particleOptions.behaviors
    );

    // Resolve options that might be functions or ranges
    const { size, color, ...restOptions } = this.config.particleOptions;

    let finalSize;
    if (typeof size === "function") {
      finalSize = size();
    } else if (
      size &&
      typeof size === "object" &&
      "min" in size &&
      "max" in size
    ) {
      finalSize = Math.random() * (size.max - size.min) + size.min;
    } else {
      finalSize = size;
    }

    const finalColor = typeof color === "function" ? color() : color;

    const particleConfig: any = {
      ...restOptions,
      behaviors: behaviors,
      radius: finalSize,
      color: finalColor,
      centerPoint: this.position.clone(),
    };

    // If direction or angle is provided, give the particle an initial velocity
    if (this.config.direction || this.config.angle !== undefined) {
      let baseDirection: Vector2;

      if (this.config.angle !== undefined) {
        // Convert angle (0-1) to radians
        const angleInRadians = this.config.angle * Math.PI * 2;
        baseDirection = new Vector2(
          Math.cos(angleInRadians),
          Math.sin(angleInRadians)
        );
      } else if (this.config.direction) {
        // Use the direction vector if angle is not provided
        baseDirection = new Vector2(
          this.config.direction.x,
          this.config.direction.y
        ).normalize();
      } else {
        // Fallback, though the outer 'if' should prevent this
        baseDirection = new Vector2(1, 0);
      }

      const spread = this.config.spread
        ? this.config.spread * (Math.PI / 180)
        : 0;
      const randomAngle = (Math.random() - 0.5) * spread;
      const finalDirection = baseDirection.clone().rotate(randomAngle);
      const speed = this.config.particleOptions.speed ?? 200; // Use configured speed or default
      const initialVelocity = finalDirection.multiply(speed);
      particleConfig.vx = initialVelocity.x;
      particleConfig.vy = initialVelocity.y;
    }

    const particle = new Particle(
      this.position.x,
      this.position.y,
      particleConfig
    );

    this.particleManager.addParticle(particle);
  }
}

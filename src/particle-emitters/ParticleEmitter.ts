import { Vector2 } from "../game-objects/Vector2";
import { Emitter, EmitterConfig, ParticleEmitterConfig } from "./types";
import { Particle } from "../game-objects/Particle";
import { ParticleManager } from "../managers/ParticleManager";
import { BehaviorManager } from "../managers/BehaviorManager";

/**
 * A unified emitter that can be configured to create a variety of effects.
 */
export class ParticleEmitter implements Emitter {
  public position: Vector2;
  protected particleManager: ParticleManager;
  public config: EmitterConfig;

  private emissionTimer: number = 0;
  protected aliveTimer: number = 0;
  private rate: number; // particles per second
  public behaviorManager: BehaviorManager<ParticleEmitter>;
  private originalRate: number;

  constructor(particleManager: ParticleManager, config: EmitterConfig) {
    this.particleManager = particleManager;
    this.config = config;
    if (typeof config.position === "function") {
      this.position = config.position();
    } else {
      this.position = config.position;
    }
    this.rate = (config as ParticleEmitterConfig).rate ?? 0;
    this.originalRate = this.rate;
    this.behaviorManager = new BehaviorManager<ParticleEmitter>();
  }

  public get emitRate(): number {
    return this.rate;
  }

  public set emitRate(value: number) {
    this.rate = value;
    this.originalRate = value;
  }

  public get particleLifetime(): number {
    return this.config.particleOptions.lifetime ?? 0;
  }

  public set particleLifetime(value: number) {
    this.config.particleOptions.lifetime = value;
  }

  stop(): void {
    this.rate = 0;
  }

  start(): void {
    this.rate = this.originalRate;
  }

  update(deltaTime: number, time: number): void {
    if (typeof this.config.position === "function") {
      this.position = this.config.position();
    }
    this.behaviorManager.update(this, deltaTime, time);

    if (this.rate > 0) {
      this.aliveTimer += deltaTime;
      this.emissionTimer += deltaTime;

      const emissionInterval = 1 / this.rate;

      while (this.emissionTimer >= emissionInterval) {
        this.emitParticle();
        this.emissionTimer -= emissionInterval;
      }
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
    const { radius, color, ...restOptions } = this.config.particleOptions;

    let finalRadius;
    if (typeof radius === "function") {
      finalRadius = radius();
    } else if (
      radius &&
      typeof radius === "object" &&
      "min" in radius &&
      "max" in radius
    ) {
      finalRadius = Math.random() * (radius.max - radius.min) + radius.min;
    } else {
      finalRadius = radius;
    }

    const finalColor = typeof color === "function" ? color() : color;

    const particleConfig: any = {
      ...restOptions,
      behaviors: behaviors,
      radius: finalRadius,
      color: finalColor,
      centerPoint: this.position.clone(),
    };

    // If direction or angle is provided, give the particle an initial velocity
    if (this.config.type === "particle") {
      const config = this.config as ParticleEmitterConfig;
      if (config.direction || config.angle !== undefined) {
        let baseDirection: Vector2;

        if (config.angle !== undefined) {
          // Convert angle (0-1) to radians
          const angleInRadians = config.angle * Math.PI * 2;
          baseDirection = new Vector2(
            Math.cos(angleInRadians),
            Math.sin(angleInRadians)
          );
        } else if (config.direction) {
          // Use the direction vector if angle is not provided
          baseDirection = new Vector2(
            config.direction.x,
            config.direction.y
          ).normalize();
        } else {
          // Fallback, though the outer 'if' should prevent this
          baseDirection = new Vector2(1, 0);
        }

        const spread = config.spread ? config.spread * (Math.PI / 180) : 0;
        const randomAngle = (Math.random() - 0.5) * spread;
        const finalDirection = baseDirection.clone().rotate(randomAngle);
        const speed = this.config.particleOptions.speed ?? 200; // Use configured speed or default
        const initialVelocity = finalDirection.multiply(speed);
        particleConfig.vx = initialVelocity.x;
        particleConfig.vy = initialVelocity.y;
      }
    }

    const particle = new Particle(
      this.position.x,
      this.position.y,
      particleConfig
    );

    this.particleManager.addParticle(particle);
  }
}

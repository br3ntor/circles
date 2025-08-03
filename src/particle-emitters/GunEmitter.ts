import { Vector2 } from "../game-objects/Vector2";
import { Emitter, EmitterConfig } from "./types";
import { Particle } from "../game-objects/Particle";
import { ParticleManager } from "../managers/ParticleManager";

/**
 * An emitter that shoots particles in a specific direction, like a gun.
 */
export class GunEmitter implements Emitter {
  public position: Vector2;
  private particleManager: ParticleManager;
  private config: EmitterConfig;
  private direction: Vector2;

  private emissionTimer: number = 0;
  private aliveTimer: number = 0;
  private rate: number; // particles per second

  constructor(
    particleManager: ParticleManager,
    config: EmitterConfig,
    direction: Vector2
  ) {
    this.particleManager = particleManager;
    this.config = config;
    this.position = new Vector2(config.position.x, config.position.y);
    this.rate = config.rate;
    this.direction = direction.normalize();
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
    const initialVelocity = this.direction.multiply(200); // Bullet speed

    const particle = new Particle(this.position.x, this.position.y, {
      ...restOptions,
      behaviors: behaviors,
      radius: finalSize,
      color: finalColor,
      vx: initialVelocity.x,
      vy: initialVelocity.y,
      lifetime: this.config.particleOptions.lifetime ?? 2, // Default 2-second lifetime
    });

    this.particleManager.addParticle(particle);
  }

  isFinished(): boolean {
    if (this.config.duration) {
      return this.aliveTimer >= this.config.duration;
    }
    // If no duration is set, it runs indefinitely
    return false;
  }
}

import {
  OrbitBehavior,
  RandomBehavior,
  SpiralBehavior,
  WaveBehavior,
  CollisionBehavior,
  WallBehavior,
  FadeOutBehavior,
  LightingBehavior,
  ExperimentalBehavior,
  SinusoidalBehavior,
  GoalCollisionBehavior,
} from "../particle-behaviors";
import { BehaviorConfig } from "../particle-behaviors/types.js";
import { Goal } from "../game-objects/Goal.js";
import { Particle } from "../game-objects/Particle.js";
import { ParticleBehavior } from "../game-objects/types.js";

export class ParticleManager {
  public canvas: HTMLCanvasElement;
  private particles: Particle[];
  public goal: Goal;

  constructor(canvas: HTMLCanvasElement, goal: Goal) {
    this.canvas = canvas;
    this.particles = [];
    this.goal = goal;
  }

  update(deltaTime: number, time: number): void {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const particle = this.particles[i];
      particle.update(deltaTime, time);
      if (!particle.isAlive()) {
        // Caveat on "Swap and Pop":
        // This technique is fast (O(1)), but it does not preserve the order of particles.
        // If rendering order or other sequential logic is important, this method may cause issues.
        // In such cases, stick with splice() or use a deferred removal strategy.
        const lastParticle = this.particles.pop();
        if (lastParticle && lastParticle !== particle) {
          this.particles[i] = lastParticle;
        }
      }
    }
  }

  draw(ctx: CanvasRenderingContext2D): void {
    this.particles.forEach((particle) => {
      particle.draw(ctx);

      // Handle seamless wrapping
      const wallBehavior = particle.behaviorManager.findBehavior(
        (b: any) => b instanceof WallBehavior
      ) as WallBehavior | undefined;

      if (wallBehavior?.mode === "seamless") {
        const { x, y } = particle.position;
        const { radius } = particle;
        const { width, height } = this.canvas;

        // Draw ghost particle on the other side if it's wrapping
        const isCrossingRight = x + radius > width;
        const isCrossingLeft = x - radius < 0;
        const isCrossingBottom = y + radius > height;
        const isCrossingTop = y - radius < 0;

        // Draw ghosts for edges
        if (isCrossingRight) particle.draw(ctx, { x: x - width, y });
        if (isCrossingLeft) particle.draw(ctx, { x: x + width, y });
        if (isCrossingBottom) particle.draw(ctx, { x, y: y - height });
        if (isCrossingTop) particle.draw(ctx, { x, y: y + height });

        // Draw ghosts for corners
        if (isCrossingRight && isCrossingTop)
          particle.draw(ctx, { x: x - width, y: y + height });
        if (isCrossingRight && isCrossingBottom)
          particle.draw(ctx, { x: x - width, y: y - height });
        if (isCrossingLeft && isCrossingTop)
          particle.draw(ctx, { x: x + width, y: y + height });
        if (isCrossingLeft && isCrossingBottom)
          particle.draw(ctx, { x: x + width, y: y - height });
      }
    });
  }

  addParticle(particle: Particle): void {
    this.particles.push(particle);
  }

  clearParticles(): void {
    this.particles = [];
  }

  getParticles(): Particle[] {
    return this.particles;
  }

  freeze(): void {
    this.particles.forEach((p) => (p.isFrozen = true));
  }

  unfreeze(): void {
    this.particles.forEach((p) => (p.isFrozen = false));
  }

  createBehaviorsFromConfig(configs: BehaviorConfig[]): ParticleBehavior[] {
    return configs.map((config) => {
      switch (config.type) {
        case "wall":
          return new WallBehavior(this.canvas, config.mode);
        case "collision":
          return new CollisionBehavior(config.mode);
        case "orbit":
          return new OrbitBehavior(config.radius, config.speed);
        case "spiral":
          return new SpiralBehavior(config.growthRate, config.rotationSpeed);
        case "wave":
          return new WaveBehavior(
            this.canvas,
            config.amplitude,
            config.frequency,
            config.speed,
            config.yOffset
          );
        case "randomMovement":
          return new RandomBehavior(config.intensity);
        case "experimental":
          return new ExperimentalBehavior(config.turnSpeed);
        case "fadeOut":
          return new FadeOutBehavior(config.fadeDuration);
        case "lighting":
          return new LightingBehavior(config.mode);
        case "sinusoidal":
          return new SinusoidalBehavior(
            this.canvas,
            config.amplitude,
            config.frequency,
            config.yOffset
          );
        case "goalCollision":
          return new GoalCollisionBehavior(config.bounce);
        default:
          // The following line should be unreachable with the new types, but it's good practice to keep it.
          // @ts-expect-error
          throw new Error(`Unknown behavior type: ${config.type}`);
      }
    });
  }
}

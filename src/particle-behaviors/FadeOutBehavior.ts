import { Particle, ParticleBehavior } from "../game-objects";

export class FadeOutBehavior implements ParticleBehavior {
  private initialLifetime: number = 0;
  private hasInitialized = false;

  constructor() {}

  update(particle: Particle, deltaTime: number): void {
    // If the particle has no lifetime, this behavior does nothing.
    if (typeof particle.lifetime !== "number") {
      return;
    }

    // Initialize on the first update call for this particle.
    if (!this.hasInitialized) {
      this.initialLifetime = particle.lifetime;
      this.hasInitialized = true;
    }

    // Decrease the remaining lifetime.
    particle.lifetime -= deltaTime;

    if (particle.lifetime <= 0) {
      particle.shouldRemove = true;
      particle.opacity = 0;
    } else {
      // Calculate opacity based on the remaining lifetime.
      particle.opacity = Math.max(0, particle.lifetime / this.initialLifetime);
    }
  }
}

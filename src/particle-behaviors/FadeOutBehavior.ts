import { Particle, ParticleBehavior } from "../game-objects";

export class FadeOutBehavior implements ParticleBehavior {
  private initialLifetime: number = 0;
  private initialOpacity: number = 0;
  private initialFillOpacity: number = 0;
  private hasInitialized = false;
  private fadeDuration?: number;

  constructor(fadeDuration?: number) {
    this.fadeDuration = fadeDuration;
  }

  update(particle: Particle, deltaTime: number): void {
    // If the particle has no lifetime, this behavior does nothing.
    if (typeof particle.lifetime !== "number") {
      return;
    }

    // Initialize on the first update call for this particle.
    if (!this.hasInitialized) {
      this.initialLifetime = particle.lifetime;
      this.initialOpacity = particle.opacity;
      this.initialFillOpacity = particle.fillOpacity;
      this.hasInitialized = true;
    }

    const fadeDuration = this.fadeDuration ?? this.initialLifetime;

    if (particle.lifetime <= fadeDuration) {
      const fadeProgress = Math.max(0, particle.lifetime / fadeDuration);
      particle.opacity = this.initialOpacity * fadeProgress;
      particle.fillOpacity = this.initialFillOpacity * fadeProgress;
    }
  }
}

import { Particle, ParticleBehavior, Vector2 } from "../game-objects";

export class SpiralBehavior implements ParticleBehavior {
  growthRate: number;
  rotationSpeed: number;

  constructor(growthRate: number = 10, rotationSpeed: number = 2) {
    this.growthRate = growthRate;
    this.rotationSpeed = rotationSpeed;
  }

  update(particle: Particle, deltaTime: number): void {
    if (!particle.centerPoint) {
      return;
    }

    const dx = particle.position.x - particle.centerPoint.x;
    const dy = particle.position.y - particle.centerPoint.y;

    const currentRadius = Math.sqrt(dx * dx + dy * dy);
    const currentAngle = Math.atan2(dy, dx);

    // Calculate the new radius and angle for the next frame
    const nextRadius = currentRadius + this.growthRate * deltaTime;
    const nextAngle = currentAngle + this.rotationSpeed * deltaTime;

    // Calculate the particle's target position in the next frame
    const nextPosition = new Vector2(
      particle.centerPoint.x + Math.cos(nextAngle) * nextRadius,
      particle.centerPoint.y + Math.sin(nextAngle) * nextRadius
    );

    // Calculate the required velocity to move from the current to the next position
    const velocity = new Vector2(
      (nextPosition.x - particle.position.x) / deltaTime,
      (nextPosition.y - particle.position.y) / deltaTime
    );

    particle.velocity = velocity;
  }
}

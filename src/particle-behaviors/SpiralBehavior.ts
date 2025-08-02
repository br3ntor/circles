import { Particle, ParticleBehavior, Vector2 } from "../game-objects";

export class SpiralBehavior implements ParticleBehavior {
  centerPoint: Vector2;
  growthRate: number;
  rotationSpeed: number;

  constructor(
    centerPoint: Vector2,
    growthRate: number = 10,
    rotationSpeed: number = 2
  ) {
    this.centerPoint = centerPoint;
    this.growthRate = growthRate;
    this.rotationSpeed = rotationSpeed;
  }

  update(particle: Particle, deltaTime: number): void {
    const dx = particle.position.x - this.centerPoint.x;
    const dy = particle.position.y - this.centerPoint.y;

    const currentRadius = Math.sqrt(dx * dx + dy * dy);
    const currentAngle = Math.atan2(dy, dx);

    // Calculate the new radius and angle for the next frame
    const nextRadius = currentRadius + this.growthRate * deltaTime;
    const nextAngle = currentAngle + this.rotationSpeed * deltaTime;

    // Calculate the particle's target position in the next frame
    const nextPosition = new Vector2(
      this.centerPoint.x + Math.cos(nextAngle) * nextRadius,
      this.centerPoint.y + Math.sin(nextAngle) * nextRadius
    );

    // Calculate the required velocity to move from the current to the next position
    const velocity = new Vector2(
      (nextPosition.x - particle.position.x) / deltaTime,
      (nextPosition.y - particle.position.y) / deltaTime
    );

    particle.velocity = velocity;
  }
}

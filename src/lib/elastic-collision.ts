import { IGameObject, Vector2 } from "../game-objects";

export interface Collidable extends IGameObject {
  velocity: Vector2;
  mass: number;
  radius: number; // Added radius to interface for type safety
}

/**
 * Rotates a vector by a given angle.
 * @param velocity - The vector to rotate.
 * @param angle - The angle in radians.
 * @returns The rotated vector.
 */
function rotate(velocity: Vector2, angle: number): Vector2 {
  // Cache trigonometric calculations for performance
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);

  return new Vector2(
    velocity.x * cos - velocity.y * sin,
    velocity.x * sin + velocity.y * cos
  );
}

/**
 * Resolves elastic collisions between two particles.
 * @param particle - The first particle.
 * @param otherParticle - The second particle.
 * @param centerA - The collision center position of the first particle.
 * @param centerB - The collision center position of the second particle.
 */
export default function resolveCollision(
  particle: Collidable,
  otherParticle: Collidable,
  centerA: Vector2,
  centerB: Vector2
): void {
  // Parameter validation
  if (particle.mass <= 0 || otherParticle.mass <= 0) {
    console.error("Invalid mass values for collision resolution");
    return;
  }

  const EPSILON = 1e-10;

  // Positional correction to prevent particles from sticking together
  const distance = centerA.distanceTo(centerB);
  const overlap = particle.radius + otherParticle.radius - distance;

  if (overlap > EPSILON) {
    const totalMass = particle.mass + otherParticle.mass;

    // Avoid division by zero
    if (distance < EPSILON) {
      // If particles are exactly on top of each other, separate them along a random direction
      const separationAngle = Math.random() * 2 * Math.PI;
      const separation = new Vector2(
        Math.cos(separationAngle),
        Math.sin(separationAngle)
      ).multiply(overlap * 0.5);

      particle.position = particle.position.add(separation);
      otherParticle.position = otherParticle.position.subtract(separation);
    } else {
      const correction = centerB
        .subtract(centerA)
        .normalize()
        .multiply(overlap * 1.01); // Small buffer to prevent immediate re-collision

      // Distribute correction based on mass ratios (lighter objects move more)
      particle.position = particle.position.subtract(
        correction.multiply(otherParticle.mass / totalMass)
      );
      otherParticle.position = otherParticle.position.add(
        correction.multiply(particle.mass / totalMass)
      );
    }
  }

  // Calculate the difference in velocities
  const xVelocityDiff = particle.velocity.x - otherParticle.velocity.x;
  const yVelocityDiff = particle.velocity.y - otherParticle.velocity.y;

  // Calculate the distance between the particles' centers
  const xDist = centerB.x - centerA.x;
  const yDist = centerB.y - centerA.y;

  // Prevent resolving collisions for particles moving away from each other
  if (xVelocityDiff * xDist + yVelocityDiff * yDist >= 0) {
    // Calculate the angle of the collision axis
    const angle = -Math.atan2(yDist, xDist);

    // Store mass of each particle for easier access
    const m1 = particle.mass;
    const m2 = otherParticle.mass;
    const totalMass = m1 + m2;

    // Rotate the velocity vectors to align with the collision axis (1D problem)
    const u1 = rotate(particle.velocity, angle);
    const u2 = rotate(otherParticle.velocity, angle);

    // Apply the 1D elastic collision formula with improved numerical stability
    const v1x = (u1.x * (m1 - m2) + u2.x * 2 * m2) / totalMass;
    const v2x = (u2.x * (m2 - m1) + u1.x * 2 * m1) / totalMass;

    // Create new velocity vectors (y-component remains unchanged in collision axis)
    const v1 = new Vector2(v1x, u1.y);
    const v2 = new Vector2(v2x, u2.y);

    // Rotate the new velocity vectors back to the original coordinate system
    const vFinal1 = rotate(v1, -angle);
    const vFinal2 = rotate(v2, -angle);

    // Update the particles' velocities
    particle.velocity = vFinal1;
    otherParticle.velocity = vFinal2;
  }
}

/**
 * Utility function to check if two circles are colliding
 * @param obj1 - First collidable object
 * @param obj2 - Second collidable object
 * @param pos1 - Position of first object (optional, uses obj1.position if not provided)
 * @param pos2 - Position of second object (optional, uses obj2.position if not provided)
 * @returns True if objects are colliding
 */
export function areColliding(
  obj1: Collidable,
  obj2: Collidable,
  pos1?: Vector2,
  pos2?: Vector2
): boolean {
  const position1 = pos1 || obj1.position;
  const position2 = pos2 || obj2.position;
  const distance = position1.distanceTo(position2);
  return distance < obj1.radius + obj2.radius;
}

/**
 * Calculates the collision response for objects with different restitution coefficients
 * @param particle - First particle
 * @param otherParticle - Second particle
 * @param centerA - Collision center of first particle
 * @param centerB - Collision center of second particle
 * @param restitution - Coefficient of restitution (0 = perfectly inelastic, 1 = perfectly elastic)
 */
export function resolveCollisionWithRestitution(
  particle: Collidable,
  otherParticle: Collidable,
  centerA: Vector2,
  centerB: Vector2,
  restitution: number = 1.0
): void {
  // First apply the standard elastic collision
  resolveCollision(particle, otherParticle, centerA, centerB);

  // Then apply restitution factor if not perfectly elastic
  if (restitution < 1.0) {
    particle.velocity = particle.velocity.multiply(restitution);
    otherParticle.velocity = otherParticle.velocity.multiply(restitution);
  }
}

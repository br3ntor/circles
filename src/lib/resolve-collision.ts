import { Vector2 } from "./Vector2";
import { Entity } from "../systems/EntityManager";
import { PositionComponent } from "../components/PositionComponent";
import { VelocityComponent } from "../components/VelocityComponent";
import { RenderComponent } from "../components/RenderComponent";

export interface Collidable {
  id: Entity;
  position: PositionComponent;
  velocity: VelocityComponent;
  render: RenderComponent;
  mass: number;
}

/**
 * Rotates a vector by a given angle.
 */
function rotate(velocity: Vector2, angle: number): Vector2 {
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);

  return new Vector2(
    velocity.x * cos - velocity.y * sin,
    velocity.x * sin + velocity.y * cos
  );
}

/**
 * Resolves elastic collisions between two entities.
 */
export default function resolveCollision(
  particle: Collidable,
  otherParticle: Collidable
): void {
  // Parameter validation
  if (particle.mass <= 0 || otherParticle.mass <= 0) {
    console.error("Invalid mass values for collision resolution");
    return;
  }

  const EPSILON = 1e-10;

  // Positional correction to prevent particles from sticking together
  const distance = particle.position.position.distance(
    otherParticle.position.position
  );
  const overlap =
    particle.render.radius + otherParticle.render.radius - distance;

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

      particle.position.position = particle.position.position.add(separation);
      otherParticle.position.position =
        otherParticle.position.position.subtract(separation);
    } else {
      const correction = otherParticle.position.position
        .subtract(particle.position.position)
        .normalize()
        .multiply(overlap * 1.01); // Small buffer to prevent immediate re-collision

      // Distribute correction based on mass ratios (lighter objects move more)
      particle.position.position = particle.position.position.subtract(
        correction.multiply(otherParticle.mass / totalMass)
      );
      otherParticle.position.position = otherParticle.position.position.add(
        correction.multiply(particle.mass / totalMass)
      );
    }
  }

  // Calculate the difference in velocities
  const xVelocityDiff =
    particle.velocity.velocity.x - otherParticle.velocity.velocity.x;
  const yVelocityDiff =
    particle.velocity.velocity.y - otherParticle.velocity.velocity.y;

  // Calculate the distance between the particles' centers
  const xDist =
    otherParticle.position.position.x - particle.position.position.x;
  const yDist =
    otherParticle.position.position.y - particle.position.position.y;

  // Prevent resolving collisions for particles moving away from each other
  if (xVelocityDiff * xDist + yVelocityDiff * yDist >= 0) {
    // Calculate the angle of the collision axis
    const angle = -Math.atan2(yDist, xDist);

    // Store mass of each particle for easier access
    const m1 = particle.mass;
    const m2 = otherParticle.mass;
    const totalMass = m1 + m2;

    // Rotate the velocity vectors to align with the collision axis (1D problem)
    const u1 = rotate(particle.velocity.velocity, angle);
    const u2 = rotate(otherParticle.velocity.velocity, angle);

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
    particle.velocity.velocity = vFinal1;
    otherParticle.velocity.velocity = vFinal2;
  }
}

/**
 * Utility function to check if two circles are colliding
 */
export function areColliding(
  obj1: Collidable,
  obj2: Collidable,
  pos1?: Vector2,
  pos2?: Vector2
): boolean {
  const position1 = pos1 || obj1.position.position;
  const position2 = pos2 || obj2.position.position;
  const distance = position1.distance(position2);
  return distance < obj1.render.radius + obj2.render.radius;
}

/**
 * Calculates the collision response for objects with different restitution coefficients
 */
export function resolveCollisionWithRestitution(
  particle: Collidable,
  otherParticle: Collidable,
  restitution: number = 1.0
): void {
  // First apply the standard elastic collision
  resolveCollision(particle, otherParticle);

  // Then apply restitution factor if not perfectly elastic
  if (restitution < 1.0) {
    particle.velocity.velocity =
      particle.velocity.velocity.multiply(restitution);
    otherParticle.velocity.velocity =
      otherParticle.velocity.velocity.multiply(restitution);
  }
}

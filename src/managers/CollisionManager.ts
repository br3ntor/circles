import type { Goal } from "../game-objects/Goal";
import { Particle } from "../game-objects/Particle";
import type { Player } from "../game-objects/Player";
import { Guardian } from "../game-objects/Guardian";
import { Vector2 } from "../game-objects/Vector2";
import { WallBehavior } from "../particle-behaviors";
import { Quadtree } from "../lib/Quadtree";
import resolveCollision, { Collidable } from "../lib/elastic-collision";
import { CollisionBehavior } from "../particle-behaviors/CollisionBehavior";
import { debugSettings } from "../config/debug-settings";

type CollidableObject = Particle | Player | Guardian | Goal;
type QuadtreeObject = Player | Particle | Guardian;

const MAX_POOL_SIZE = 1000; // Safeguard for memory usage

export class CollisionManager extends EventTarget {
  private canvas: HTMLCanvasElement;
  private activeCollisions = new Set<string>();
  private quadtree: Quadtree<QuadtreeObject>;
  public useQuadtree: boolean = true;
  private deltaTime: number = 1 / 60; // Default to 60 FPS, should be set externally
  private positionPool: Vector2[] = [];
  private poolIndex: number = 0;
  private hasSeamlessBehavior: boolean = false;

  constructor(canvas: HTMLCanvasElement) {
    super();
    this.canvas = canvas;
    const boundary = {
      x: 0,
      y: 0,
      width: this.canvas.width,
      height: this.canvas.height,
    };
    this.quadtree = new Quadtree<QuadtreeObject>(boundary, 4);
  }

  public setDeltaTime(dt: number): void {
    this.deltaTime = dt;
  }

  private getCollisionKey(
    obj1: CollidableObject,
    obj2: CollidableObject
  ): string {
    const ids = [obj1.id, obj2.id].sort();
    return ids.join("-");
  }

  private getPooledVector(x: number, y: number): Vector2 {
    if (this.poolIndex >= this.positionPool.length) {
      // Grow the pool if it's not large enough, up to a max size
      if (this.positionPool.length < MAX_POOL_SIZE) {
        this.positionPool.push(new Vector2(x, y));
      } else {
        // If the pool is full, just reuse the last vector.
        // This is a fallback and may cause minor visual artifacts in extreme cases,
        // but it prevents memory leaks.
        this.poolIndex = this.positionPool.length - 1;
      }
    }

    // Reuse an existing vector from the pool
    const vector = this.positionPool[this.poolIndex];
    vector.x = x;
    vector.y = y;
    this.poolIndex++;
    return vector;
  }

  public *getWrappedPositions(
    object: CollidableObject
  ): Generator<Vector2, void, unknown> {
    yield object.position;

    if (object instanceof Particle) {
      const wallBehavior = object.behaviorManager.findBehavior(
        (b) => b instanceof WallBehavior
      ) as WallBehavior | undefined;

      if (wallBehavior?.mode === "seamless") {
        const { width, height } = this.canvas;
        const { x, y } = object.position;
        const r = object.radius;

        if (x < r) yield this.getPooledVector(x + width, y);
        if (x > width - r) yield this.getPooledVector(x - width, y);
        if (y < r) yield this.getPooledVector(x, y + height);
        if (y > height - r) yield this.getPooledVector(x, y - height);

        if (x < r && y < r) yield this.getPooledVector(x + width, y + height);
        if (x > width - r && y < r)
          yield this.getPooledVector(x - width, y + height);
        if (x < r && y > height - r)
          yield this.getPooledVector(x + width, y - height);
        if (x > width - r && y > height - r)
          yield this.getPooledVector(x - width, y - height);
      }
    }
  }

  private resetPool(): void {
    this.poolIndex = 0;
  }

  public checkCollisions(
    particles: Particle[],
    player?: Player,
    guardians: Guardian[] = [],
    goal?: Goal,
    maxResolutionPasses: number = 3
  ): void {
    // Reset the object pool at the beginning of each collision check cycle.
    // This ensures that we reuse vectors from the start of the pool for each frame,
    // preventing uncontrolled pool growth and keeping memory usage stable.
    this.resetPool();

    // Check for seamless behavior, which is incompatible with the quadtree
    this.hasSeamlessBehavior = particles.some(
      (p) =>
        (
          p.behaviorManager.findBehavior((b) => b instanceof WallBehavior) as
            | WallBehavior
            | undefined
        )?.mode === "seamless"
    );

    const objects: QuadtreeObject[] = [...particles, ...guardians];
    if (player) {
      objects.push(player);
    }

    // Multiple resolution passes to handle cascading collisions
    debugSettings.collisionPasses = 0;
    for (let pass = 0; pass < maxResolutionPasses; pass++) {
      debugSettings.collisionPasses = pass + 1;
      let collisionsResolved = false;

      // The quadtree is disabled if seamless wrapping is active because it
      // cannot correctly handle collisions across the screen boundaries.
      if (this.useQuadtree && !this.hasSeamlessBehavior) {
        collisionsResolved = this.checkCollisionsWithQuadtree(objects);
      } else {
        collisionsResolved = this.checkCollisionsBruteForce(objects);
      }

      // Early exit if no collisions were resolved this pass
      if (!collisionsResolved) break;
    }

    if (goal) {
      this.checkParticleGoalCollisions(particles, goal);
    }
  }

  private checkCollisionsWithQuadtree(objects: QuadtreeObject[]): boolean {
    this.quadtree.clear();
    for (const obj of objects) {
      this.quadtree.insert(obj);
    }

    const currentFrameCollisions = new Set<string>();
    let collisionsResolved = false;

    for (const obj1 of objects) {
      // Expand query range based on velocity for fast-moving objects
      const velocityMagnitude = obj1.velocity?.magnitude() || 0;
      const velocityExpansion = velocityMagnitude * this.deltaTime * 2; // 2x for safety margin
      const expansion = Math.max(velocityExpansion, obj1.radius * 0.1); // Minimum 10% radius expansion

      const range = {
        x: obj1.position.x - obj1.radius - expansion,
        y: obj1.position.y - obj1.radius - expansion,
        width: (obj1.radius + expansion) * 2,
        height: (obj1.radius + expansion) * 2,
      };

      const potentialCollisions = this.quadtree.query(range);

      for (const obj2 of potentialCollisions) {
        if (obj1.id === obj2.id) continue;

        const collisionKey = this.getCollisionKey(obj1, obj2);
        if (currentFrameCollisions.has(collisionKey)) continue;

        if (this.handleCollision(obj1, obj2, currentFrameCollisions)) {
          collisionsResolved = true;
        }
      }
    }

    this.updateActiveCollisions(currentFrameCollisions, objects);
    return collisionsResolved;
  }

  private checkCollisionsBruteForce(objects: QuadtreeObject[]): boolean {
    const currentFrameCollisions = new Set<string>();
    let collisionsResolved = false;

    for (let i = 0; i < objects.length; i++) {
      for (let j = i + 1; j < objects.length; j++) {
        const obj1 = objects[i];
        const obj2 = objects[j];
        if (this.handleCollision(obj1, obj2, currentFrameCollisions)) {
          collisionsResolved = true;
        }
      }
    }

    this.updateActiveCollisions(currentFrameCollisions, objects);
    return collisionsResolved;
  }

  private handleCollision(
    obj1: QuadtreeObject,
    obj2: QuadtreeObject,
    currentFrameCollisions: Set<string>
  ): boolean {
    const obj1Positions = this.getWrappedPositions(obj1);
    const obj2Positions = this.getWrappedPositions(obj2);

    let bestCollision: {
      pos1: Vector2;
      pos2: Vector2;
      distance: number;
    } | null = null;

    // Find the closest collision among all wrapped positions
    for (const pos1 of obj1Positions) {
      for (const pos2 of obj2Positions) {
        const distance = pos1.distanceTo(pos2);
        if (distance < obj1.radius + obj2.radius) {
          if (!bestCollision || distance < bestCollision.distance) {
            bestCollision = { pos1, pos2, distance };
          }
        }
      }
    }

    if (bestCollision) {
      const collisionKey = this.getCollisionKey(obj1, obj2);
      currentFrameCollisions.add(collisionKey);

      // Immediate collision resolution
      this.resolveCollisionImmediately(
        obj1,
        obj2,
        bestCollision.pos1,
        bestCollision.pos2
      );

      // Dispatch event for other systems (audio, effects, etc.)
      if (!this.activeCollisions.has(collisionKey)) {
        this.activeCollisions.add(collisionKey);
        this.dispatchEvent(
          new CustomEvent("collision-start", {
            detail: {
              object1: obj1,
              object2: obj2,
              position1: bestCollision.pos1,
              position2: bestCollision.pos2,
            },
          })
        );
      }

      // Call handleCollision on behaviors
      if (obj1 instanceof Particle) {
        for (const behavior of obj1.behaviorManager.behaviors) {
          behavior.handleCollision?.(
            obj1,
            obj2,
            bestCollision.pos1,
            bestCollision.pos2
          );
        }
      } else if (obj1 instanceof Guardian) {
        for (const behavior of obj1.behaviorManager.behaviors) {
          behavior.handleCollision?.(
            obj1,
            obj2,
            bestCollision.pos1,
            bestCollision.pos2
          );
        }
      }

      if (obj2 instanceof Particle) {
        for (const behavior of obj2.behaviorManager.behaviors) {
          behavior.handleCollision?.(
            obj2,
            obj1,
            bestCollision.pos2,
            bestCollision.pos1
          );
        }
      } else if (obj2 instanceof Guardian) {
        for (const behavior of obj2.behaviorManager.behaviors) {
          behavior.handleCollision?.(
            obj2,
            obj1,
            bestCollision.pos2,
            bestCollision.pos1
          );
        }
      }

      return true; // Collision was resolved
    }

    return false; // No collision
  }

  private resolveCollisionImmediately(
    obj1: QuadtreeObject,
    obj2: QuadtreeObject,
    pos1: Vector2,
    pos2: Vector2
  ): void {
    // Get collision behaviors
    const obj1Behavior = this.getCollisionBehavior(obj1);
    const obj2Behavior = this.getCollisionBehavior(obj2);

    // Use the more restrictive behavior mode
    const mode1 = obj1Behavior?.mode || "none";
    const mode2 = obj2Behavior?.mode || "none";

    // Priority: resolve > repel > none
    const effectiveMode = this.getEffectiveMode(mode1, mode2);

    if (effectiveMode === "resolve") {
      if (this.isCollidable(obj1) && this.isCollidable(obj2)) {
        resolveCollision(obj1, obj2, pos1, pos2);

        // Apply slight velocity damping for stability
        const damping = 0.999;
        obj1.velocity = obj1.velocity.multiply(damping);
        obj2.velocity = obj2.velocity.multiply(damping);
      }
    } else if (effectiveMode === "repel") {
      this.applyRepulsion(obj1, obj2, pos1, pos2);
    }
  }

  private getCollisionBehavior(
    obj: QuadtreeObject
  ): CollisionBehavior | undefined {
    if ("behaviorManager" in obj && obj.behaviorManager) {
      return obj.behaviorManager.findBehavior(
        (b) => b instanceof CollisionBehavior
      ) as CollisionBehavior | undefined;
    }
    return undefined;
  }

  private getEffectiveMode(
    mode1: "resolve" | "repel" | "none",
    mode2: "resolve" | "repel" | "none"
  ): "resolve" | "repel" | "none" {
    const priority = { resolve: 3, repel: 2, none: 1 };
    return priority[mode1] >= priority[mode2] ? mode1 : mode2;
  }

  private applyRepulsion(
    obj1: QuadtreeObject,
    obj2: QuadtreeObject,
    pos1: Vector2,
    pos2: Vector2
  ): void {
    const repulsionStrength = 10;
    const direction = pos1.subtract(pos2).normalize();
    const force = direction.multiply(repulsionStrength);

    if (obj1.velocity && obj2.velocity) {
      obj1.velocity = obj1.velocity.add(force);
      obj2.velocity = obj2.velocity.subtract(force);
    }
  }

  private isCollidable(obj: any): obj is Collidable {
    return obj.velocity !== undefined && obj.mass !== undefined;
  }

  private updateActiveCollisions(
    currentFrameCollisions: Set<string>,
    objects: QuadtreeObject[]
  ) {
    for (const key of this.activeCollisions) {
      if (!currentFrameCollisions.has(key)) {
        const [id1, id2] = key.split("-");
        const obj1 = objects.find((o) => o.id === id1);
        const obj2 = objects.find((o) => o.id === id2);
        if (obj1 && obj2) {
          this.dispatchEvent(
            new CustomEvent("collision-end", {
              detail: { object1: obj1, object2: obj2 },
            })
          );
        }
        this.activeCollisions.delete(key);
      }
    }
  }

  public checkParticleGoalCollisions(particles: Particle[], goal: Goal): void {
    for (const particle of particles) {
      const distance = particle.position.distanceTo(goal.position);
      if (distance < particle.radius + goal.radius) {
        this.dispatchEvent(
          new CustomEvent("particle-goal-collision", {
            detail: {
              particle,
              goal,
              position: particle.position,
              goalPosition: goal.position,
            },
          })
        );
      }
    }
  }
}

import type { Goal } from "../game-objects/Goal";
import { Particle } from "../game-objects/Particle";
import type { Player } from "../game-objects/Player";
import type { Guardian } from "../game-objects/Guardian";
import { Vector2 } from "../game-objects/Vector2";
import { WallBehavior } from "../particle-behaviors";
import { Quadtree } from "../lib/Quadtree";

type Collidable = Particle | Player | Guardian | Goal;
type QuadtreeObject = Player | Particle | Guardian;

export class CollisionManager extends EventTarget {
  private canvas: HTMLCanvasElement;
  private activeCollisions = new Set<string>();
  private quadtree: Quadtree<QuadtreeObject>;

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

  private getCollisionKey(obj1: Collidable, obj2: Collidable): string {
    // Ensure consistent order for the key
    const ids = [obj1.id, obj2.id].sort();
    return ids.join("-");
  }

  public getWrappedPositions(object: Collidable): Vector2[] {
    const positions: Vector2[] = [object.position];

    // Only apply wrapping logic for particles with seamless wall behavior
    if (object instanceof Particle) {
      const wallBehavior = object.behaviorManager.findBehavior(
        (b) => b instanceof WallBehavior
      ) as WallBehavior | undefined;

      if (wallBehavior?.mode === "seamless") {
        const { width, height } = this.canvas;
        const { x, y } = object.position;
        const r = object.radius;

        // Ghost positions for seamless wrapping
        if (x < r) positions.push(new Vector2(x + width, y));
        if (x > width - r) positions.push(new Vector2(x - width, y));
        if (y < r) positions.push(new Vector2(x, y + height));
        if (y > height - r) positions.push(new Vector2(x, y - height));

        // Corner ghosts
        if (x < r && y < r) positions.push(new Vector2(x + width, y + height));
        if (x > width - r && y < r)
          positions.push(new Vector2(x - width, y + height));
        if (x < r && y > height - r)
          positions.push(new Vector2(x + width, y - height));
        if (x > width - r && y > height - r)
          positions.push(new Vector2(x - width, y - height));
      }
    }

    return positions;
  }

  public checkCollisions(
    particles: Particle[],
    player?: Player,
    guardians: Guardian[] = [],
    goal?: Goal
  ): void {
    this.quadtree.clear();
    const objects: QuadtreeObject[] = [...particles, ...guardians];
    if (player) {
      objects.push(player);
    }
    for (const obj of objects) {
      this.quadtree.insert(obj);
    }

    const currentFrameCollisions = new Set<string>();

    for (const obj1 of objects) {
      const range = {
        x: obj1.position.x - obj1.radius,
        y: obj1.position.y - obj1.radius,
        width: obj1.radius * 2,
        height: obj1.radius * 2,
      };
      const potentialCollisions = this.quadtree.query(range);

      for (const obj2 of potentialCollisions) {
        if (obj1.id === obj2.id) continue;

        const obj1Positions = this.getWrappedPositions(obj1);
        const obj2Positions = this.getWrappedPositions(obj2);

        for (const pos1 of obj1Positions) {
          for (const pos2 of obj2Positions) {
            if (pos1.distanceTo(pos2) < obj1.radius + obj2.radius) {
              const collisionKey = this.getCollisionKey(obj1, obj2);
              currentFrameCollisions.add(collisionKey);

              if (!this.activeCollisions.has(collisionKey)) {
                this.activeCollisions.add(collisionKey);
                this.dispatchEvent(
                  new CustomEvent("collision-start", {
                    detail: {
                      object1: obj1,
                      object2: obj2,
                      position1: pos1,
                      position2: pos2,
                    },
                  })
                );
              }
              goto_next_pair: break;
            }
          }
          // @ts-ignore
          if (typeof goto_next_pair !== "undefined") break;
        }
      }
    }

    // Check for ended collisions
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

    if (goal) {
      this.checkParticleGoalCollisions(particles, goal);
    }
  }

  public checkParticleGoalCollisions(particles: Particle[], goal: Goal): void {
    for (const particle of particles) {
      const distance = particle.position.distanceTo(goal.position);
      if (distance < particle.radius + goal.radius) {
        // Collision detected, dispatch an event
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

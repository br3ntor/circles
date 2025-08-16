import { AssetManager } from "../managers/AssetManager";
import { EntityManager, Entity } from "../core/EntityManager";
import { EventBus } from "../core/EventBus";
import {
  PositionComponent,
  VelocityComponent,
  RenderComponent,
  BehaviorComponent,
  CollisionComponent,
  WallSeamlessWrapComponent,
} from "../components";
import { CollisionEvent } from "../events/CollisionEvents";
import { Quadtree } from "../lib/Quadtree";
import resolveCollision, { Collidable } from "../lib/resolve-collision";
import { Vector2 } from "../lib/Vector2";
import { System } from "./System";
import { debugSettings } from "../config/debug-settings";

type QuadtreeObject = {
  id: Entity;
  position: Vector2;
  radius: number;
};

import { SystemContext } from "../core/SystemContext";

const MAX_POOL_SIZE = 1000; // Safeguard for memory usage

export class CollisionSystem extends System {
  public quadtree: Quadtree<QuadtreeObject>;
  private activeCollisions = new Set<string>();
  private positionPool: Vector2[] = [];
  private poolIndex: number = 0;

  constructor(
    entityManager: EntityManager,
    eventBus: EventBus,
    canvas: HTMLCanvasElement,
    assetManager: AssetManager
  ) {
    super(entityManager, eventBus, canvas, assetManager);
    const boundary = {
      x: 0,
      y: 0,
      width: this.canvas.width,
      height: this.canvas.height,
    };
    this.quadtree = new Quadtree<QuadtreeObject>(boundary, 4);
  }

  private getCollisionKey(entityA: Entity, entityB: Entity): string {
    return entityA < entityB
      ? `${entityA}-${entityB}`
      : `${entityB}-${entityA}`;
  }

  public getQuadtree(): Quadtree<QuadtreeObject> {
    return this.quadtree;
  }

  public resize(width: number, height: number): void {
    const boundary = {
      x: 0,
      y: 0,
      width: width,
      height: height,
    };
    this.quadtree = new Quadtree<QuadtreeObject>(boundary, 4);
  }

  public update(context: SystemContext): void {
    this.resetPool();
    debugSettings.metrics.collisionPasses = 0;

    const entities = this.entityManager.queryEntities([
      "PositionComponent",
      "VelocityComponent",
      "RenderComponent",
      "CollisionComponent",
    ]);

    // Check for seamless behavior, which is incompatible with the quadtree
    const hasSeamlessBehavior = entities.some((entity: Entity) => {
      const behavior = this.entityManager.getComponent<BehaviorComponent>(
        entity,
        "BehaviorComponent"
      );
      return behavior?.behaviors.some(
        (b) => b.type === "wall" && b.mode === "seamless"
      );
    });

    const maxResolutionPasses = debugSettings.collisionSystem
      .useMultipleResolutionPasses
      ? 3
      : 1;
    for (let pass = 0; pass < maxResolutionPasses; pass++) {
      debugSettings.metrics.collisionPasses++;
      let collisionsResolved = false;
      const useQuadtree =
        debugSettings.collisionSystem.useQuadtree && !hasSeamlessBehavior;

      if (useQuadtree) {
        collisionsResolved = this.checkCollisionsWithQuadtree(
          entities,
          context.deltaTime
        );
      } else {
        collisionsResolved = this.checkCollisionsBruteForce(entities);
      }
      if (!collisionsResolved) break;
    }
  }

  private checkCollisionsWithQuadtree(
    entities: Entity[],
    deltaTime: number
  ): boolean {
    this.quadtree.clear();
    let collisionsResolved = false;
    for (const entity of entities) {
      const position = this.entityManager.getComponent<PositionComponent>(
        entity,
        "PositionComponent"
      );
      const render = this.entityManager.getComponent<RenderComponent>(
        entity,
        "RenderComponent"
      );
      if (position && render) {
        this.quadtree.insert({
          id: entity,
          position: position.position,
          radius: render.radius,
        });
      }
    }

    const currentFrameCollisions = new Set<string>();

    for (const entityA of entities) {
      const posA = this.entityManager.getComponent<PositionComponent>(
        entityA,
        "PositionComponent"
      );
      const velA = this.entityManager.getComponent<VelocityComponent>(
        entityA,
        "VelocityComponent"
      );
      const renderA = this.entityManager.getComponent<RenderComponent>(
        entityA,
        "RenderComponent"
      );

      if (!posA || !velA || !renderA) continue;

      // Expand query range based on velocity for fast-moving objects
      let expansion = renderA.radius * 0.1; // Minimum 10% radius expansion
      if (debugSettings.collisionSystem.useVelocityQuadtreeExpansion) {
        const velocityMagnitude = velA.velocity.magnitude();
        const velocityExpansion = velocityMagnitude * deltaTime * 2; // 2x for safety margin
        expansion = Math.max(velocityExpansion, expansion);
      }

      const range = {
        x: posA.position.x - renderA.radius - expansion,
        y: posA.position.y - renderA.radius - expansion,
        width: (renderA.radius + expansion) * 2,
        height: (renderA.radius + expansion) * 2,
      };

      const potentialCollisions = this.quadtree.query(range);

      for (const objB of potentialCollisions) {
        const entityB = objB.id;
        if (entityA === entityB) continue;

        if (this.handleCollision(entityA, entityB, currentFrameCollisions)) {
          collisionsResolved = true;
        }
      }
    }
    this.updateActiveCollisions(currentFrameCollisions, entities);
    return collisionsResolved;
  }

  private checkCollisionsBruteForce(entities: Entity[]): boolean {
    const currentFrameCollisions = new Set<string>();
    let collisionsResolved = false;
    for (let i = 0; i < entities.length; i++) {
      for (let j = i + 1; j < entities.length; j++) {
        if (
          this.handleCollision(entities[i], entities[j], currentFrameCollisions)
        ) {
          collisionsResolved = true;
        }
      }
    }
    this.updateActiveCollisions(currentFrameCollisions, entities);
    return collisionsResolved;
  }

  private *getWrappedPositions(
    entity: Entity,
    position: PositionComponent,
    render: RenderComponent
  ): Generator<Vector2, void, unknown> {
    yield position.position;

    if (!debugSettings.collisionSystem.useSeamlessWrapping) {
      return;
    }

    const seamless = this.entityManager.getComponent<WallSeamlessWrapComponent>(
      entity,
      "WallSeamlessWrapComponent"
    );

    if (seamless) {
      const { width, height } = this.canvas;
      const { x, y } = position.position;
      const r = render.radius;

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

  private handleCollision(
    entityA: Entity,
    entityB: Entity,
    currentFrameCollisions: Set<string>
  ): boolean {
    const posA = this.entityManager.getComponent<PositionComponent>(
      entityA,
      "PositionComponent"
    );
    const velA = this.entityManager.getComponent<VelocityComponent>(
      entityA,
      "VelocityComponent"
    );
    const renderA = this.entityManager.getComponent<RenderComponent>(
      entityA,
      "RenderComponent"
    );
    const collisionA = this.entityManager.getComponent<CollisionComponent>(
      entityA,
      "CollisionComponent"
    );

    const posB = this.entityManager.getComponent<PositionComponent>(
      entityB,
      "PositionComponent"
    );
    const velB = this.entityManager.getComponent<VelocityComponent>(
      entityB,
      "VelocityComponent"
    );
    const renderB = this.entityManager.getComponent<RenderComponent>(
      entityB,
      "RenderComponent"
    );
    const collisionB = this.entityManager.getComponent<CollisionComponent>(
      entityB,
      "CollisionComponent"
    );

    if (
      !posA ||
      !velA ||
      !renderA ||
      !collisionA ||
      !posB ||
      !velB ||
      !renderB ||
      !collisionB
    ) {
      return false;
    }

    const obj1Positions = this.getWrappedPositions(entityA, posA, renderA);

    let bestCollision: {
      pos1: Vector2;
      pos2: Vector2;
      distance: number;
    } | null = null;

    // Find the closest collision among all wrapped positions
    for (const pos1 of obj1Positions) {
      const obj2Positions = this.getWrappedPositions(entityB, posB, renderB);
      for (const pos2 of obj2Positions) {
        const distance = pos1.distance(pos2);
        if (distance < renderA.radius + renderB.radius) {
          if (!bestCollision || distance < bestCollision.distance) {
            bestCollision = { pos1, pos2, distance };
          }
        }
      }
    }

    if (bestCollision) {
      const collisionKey = this.getCollisionKey(entityA, entityB);
      currentFrameCollisions.add(collisionKey);

      // Create temporary PositionComponents for resolution
      const tempPosA = new PositionComponent(
        bestCollision.pos1.x,
        bestCollision.pos1.y
      );
      const tempPosB = new PositionComponent(
        bestCollision.pos2.x,
        bestCollision.pos2.y
      );

      const collidableA: Collidable = {
        id: entityA,
        position: tempPosA,
        velocity: velA,
        render: renderA,
        mass: velA.mass,
      };
      const collidableB: Collidable = {
        id: entityB,
        position: tempPosB,
        velocity: velB,
        render: renderB,
        mass: velB.mass,
      };

      this.resolveCollision(collidableA, collidableB, collisionA, collisionB);

      // Update original positions after resolution
      posA.position.x = tempPosA.position.x;
      posA.position.y = tempPosA.position.y;
      posB.position.x = tempPosB.position.x;
      posB.position.y = tempPosB.position.y;

      if (!this.activeCollisions.has(collisionKey)) {
        this.activeCollisions.add(collisionKey);
        this.eventBus.publish(
          "collision-start",
          new CollisionEvent(entityA, entityB)
        );
      }
      return true; // Collision handled
    }
    return false; // No collision
  }

  private resolveCollision(
    entityA: Collidable,
    entityB: Collidable,
    collisionA: CollisionComponent,
    collisionB: CollisionComponent
  ): void {
    const modeA = collisionA.mode;
    const modeB = collisionB.mode;

    const effectiveMode = this.getEffectiveMode(modeA, modeB);

    if (effectiveMode === "resolve") {
      resolveCollision(entityA, entityB);
    } else if (effectiveMode === "repel") {
      this.applyRepulsion(entityA, entityB);
    }
  }

  private getEffectiveMode(
    mode1: "resolve" | "repel" | "none",
    mode2: "resolve" | "repel" | "none"
  ): "resolve" | "repel" | "none" {
    const priority = { resolve: 3, repel: 2, none: 1 };
    return priority[mode1] >= priority[mode2] ? mode1 : mode2;
  }

  private applyRepulsion(entityA: Collidable, entityB: Collidable): void {
    const repulsionStrength = 10;
    const direction = entityA.position.position
      .subtract(entityB.position.position)
      .normalize();
    const force = direction.multiply(repulsionStrength);

    entityA.velocity.velocity = entityA.velocity.velocity.add(force);
    entityB.velocity.velocity = entityB.velocity.velocity.subtract(force);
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

  private resetPool(): void {
    this.poolIndex = 0;
  }

  private updateActiveCollisions(
    currentFrameCollisions: Set<string>,
    entities: Entity[]
  ) {
    for (const key of this.activeCollisions) {
      if (!currentFrameCollisions.has(key)) {
        const [id1, id2] = key.split("-");
        const entityA = entities.find((e) => e === parseInt(id1));
        const entityB = entities.find((e) => e === parseInt(id2));
        if (entityA && entityB) {
          this.eventBus.publish(
            "collision-end",
            new CollisionEvent(entityA, entityB)
          );
        }
        this.activeCollisions.delete(key);
      }
    }
  }
}

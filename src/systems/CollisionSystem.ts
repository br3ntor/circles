import { AssetManager } from "../managers/AssetManager";
import { EntityManager, Entity } from "../core/EntityManager";
import { EventBus } from "../core/EventBus";
import {
  PositionComponent,
  VelocityComponent,
  RenderComponent,
  BehaviorComponent,
} from "../components";
import { CollisionEvent } from "../events/CollisionEvents";
import { Quadtree } from "../lib/Quadtree";
import resolveCollision, { Collidable } from "../lib/resolve-collision";
import { Vector2 } from "../lib/Vector2";
import { System } from "./System";

type QuadtreeObject = {
  id: Entity;
  position: Vector2;
  radius: number;
};

import { SystemContext } from "../core/SystemContext";

export class CollisionSystem extends System {
  private quadtree: Quadtree<QuadtreeObject>;
  private activeCollisions = new Set<string>();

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

  public update(context: SystemContext): void {
    const entities = this.entityManager.queryEntities([
      "PositionComponent",
      "VelocityComponent",
      "RenderComponent",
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

    if (hasSeamlessBehavior) {
      this.checkCollisionsBruteForce(entities);
    } else {
      this.checkCollisionsWithQuadtree(entities);
    }
  }

  private checkCollisionsWithQuadtree(entities: Entity[]): void {
    this.quadtree.clear();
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

      const range = {
        x: posA.position.x - renderA.radius,
        y: posA.position.y - renderA.radius,
        width: renderA.radius * 2,
        height: renderA.radius * 2,
      };

      const potentialCollisions = this.quadtree.query(range);

      for (const objB of potentialCollisions) {
        const entityB = objB.id;
        if (entityA === entityB) continue;

        this.handleCollision(entityA, entityB, currentFrameCollisions);
      }
    }
    this.updateActiveCollisions(currentFrameCollisions, entities);
  }

  private checkCollisionsBruteForce(entities: Entity[]): void {
    const currentFrameCollisions = new Set<string>();
    for (let i = 0; i < entities.length; i++) {
      for (let j = i + 1; j < entities.length; j++) {
        this.handleCollision(entities[i], entities[j], currentFrameCollisions);
      }
    }
    this.updateActiveCollisions(currentFrameCollisions, entities);
  }

  private handleCollision(
    entityA: Entity,
    entityB: Entity,
    currentFrameCollisions: Set<string>
  ): void {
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
    const behaviorA = this.entityManager.getComponent<BehaviorComponent>(
      entityA,
      "BehaviorComponent"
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
    const behaviorB = this.entityManager.getComponent<BehaviorComponent>(
      entityB,
      "BehaviorComponent"
    );

    if (!posA || !velA || !renderA || !posB || !velB || !renderB) {
      return;
    }

    const distance = posA.position.distance(posB.position);
    if (distance < renderA.radius + renderB.radius) {
      const collisionKey = this.getCollisionKey(entityA, entityB);
      currentFrameCollisions.add(collisionKey);

      const collidableA: Collidable = {
        id: entityA,
        position: posA,
        velocity: velA,
        render: renderA,
        mass: velA.mass,
      };
      const collidableB: Collidable = {
        id: entityB,
        position: posB,
        velocity: velB,
        render: renderB,
        mass: velB.mass,
      };

      this.resolveCollision(collidableA, collidableB, behaviorA, behaviorB);

      if (!this.activeCollisions.has(collisionKey)) {
        this.activeCollisions.add(collisionKey);
        this.eventBus.publish(
          "collision-start",
          new CollisionEvent(entityA, entityB)
        );
      }
    }
  }

  private resolveCollision(
    entityA: Collidable,
    entityB: Collidable,
    behaviorA?: BehaviorComponent,
    behaviorB?: BehaviorComponent
  ): void {
    const modeA =
      behaviorA?.behaviors.find((b) => b.type === "collision")?.mode || "none";
    const modeB =
      behaviorB?.behaviors.find((b) => b.type === "collision")?.mode || "none";

    const effectiveMode = this.getEffectiveMode(modeA as any, modeB as any);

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

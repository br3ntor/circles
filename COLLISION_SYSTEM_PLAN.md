# Plan: Full Collision System Implementation

This document outlines the steps required to fully implement the nuanced collision system from the original object-oriented project into the new ECS architecture.

## Phase 1: Establish Core Collision Component

The old system determined collision behavior (resolve, repel, none) implicitly through a `CollisionBehavior` class. The new ECS should use a dedicated `CollisionComponent` to explicitly define how an entity interacts physically with others.

1.  **Create `CollisionComponent.ts`**:

    - Define a `CollisionComponent` class.
    - It should contain a `mode` property, which can be `"resolve"`, `"repel"`, or `"none"`.
    - This component will be added to entities to specify their collision response.

2.  **Refactor `CollisionSystem.ts`**:
    - Update the system to query for entities possessing a `CollisionComponent`.
    - Modify the `resolveCollision` logic within the system to read the `mode` from the `CollisionComponent` instead of the `BehaviorComponent`. This decouples collision physics from other entity behaviors.

## Phase 2: Implement Seamless Wrapping Collision

This is a critical feature for gameplay, allowing objects that wrap around the screen to collide correctly.

1.  **Create a Vector Pool**:

    - Re-implement the `Vector2` object pool from the old `CollisionManager` within the `CollisionSystem`. This will be a private utility to avoid excessive garbage collection during collision checks. It will include `getPooledVector()` and `resetPool()` methods.

2.  **Implement `getWrappedPositions`**:

    - Adapt the `getWrappedPositions` generator function from the old `CollisionManager` into a private method within the `CollisionSystem`.
    - This function will take an entity as input and yield its primary position, as well as any "ghost" positions across the screen boundaries if it has a `WallSeamlessWrapComponent`.

3.  **Update `handleCollision` Logic**:
    - Modify the main `handleCollision` method in `CollisionSystem`.
    - It will now iterate through all wrapped positions for both colliding entities (`entityA` and `entityB`).
    - It must find the pair of positions (real or ghost) with the smallest distance to correctly identify the collision point.
    - The collision resolution will then be applied using these identified positions.

## Phase 3: Advanced Collision Features

These features enhance the robustness and performance of the collision system, especially in complex scenarios.

1.  **Implement Multiple Resolution Passes**:

    - Wrap the main collision detection loop in `CollisionSystem.update()` within another loop (e.g., `for (let i = 0; i < MAX_PASSES; i++)`).
    - Add a flag that tracks if any collisions were resolved during a pass.
    - If a pass completes with no collisions resolved, break the loop early to save performance. This ensures that cascading collisions are handled gracefully within a single frame.

2.  **Implement Velocity-Based Quadtree Expansion**:
    - In `checkCollisionsWithQuadtree`, when calculating the query range for an entity, expand the range based on the entity's velocity magnitude.
    - The expansion should be proportional to `velocity * deltaTime` to create a predictive bounding box, preventing fast-moving objects from tunneling through each other.

## Phase 4: Finalize and Refactor

1.  **Particle-Goal Collisions**:

    - Create a new, separate system (e.g., `GoalSystem.ts`).
    - This system will listen for `collision-start` events from the `EventBus`.
    - When a collision event is detected, it will check if the two entities involved are a "particle" and a "goal" (by checking their components).
    - If they are, it will trigger the appropriate game logic (e.g., scoring, level completion). This keeps the `CollisionSystem` focused purely on physics.

2.  **Cleanup and Review**:
    - Review all changes for clarity, performance, and adherence to ECS principles.
    - Ensure all new components and systems are correctly integrated into the main game loop.
    - Remove the old collision-checking logic from the `BehaviorComponent`.

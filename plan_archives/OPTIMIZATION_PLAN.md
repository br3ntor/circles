# Game Performance Optimization Plan

This document outlines a two-phase plan to improve the performance of the canvas game, focusing on collision detection and memory management.

## Phase 1: Array-Based Optimizations (Short-Term)

These changes address immediate performance bottlenecks related to inefficient array handling and can be implemented quickly.

### 1.1. Optimize Particle Removal in `ParticleManager`

**File:** `src/managers/ParticleManager.ts`

**Problem:** The `update` method currently uses `Array.prototype.filter()` to remove dead particles, creating a new array on every frame.

**Solution:** Modify the `update` method to use an in-place removal strategy. Iterate backward over the `particles` array and use `splice()` to remove dead particles.

**Current Code:**

```typescript
// src/managers/ParticleManager.ts:33
this.particles = this.particles.filter((p) => p.isAlive());
```

**Proposed Code:**

```typescript
// In ParticleManager.update()
for (let i = this.particles.length - 1; i >= 0; i--) {
  const particle = this.particles[i];
  particle.update(deltaTime, time); // Assuming update is called before this loop
  if (!particle.isAlive()) {
    this.particles.splice(i, 1);
  }
}
```

_(Note: The `update` call for the particle itself should be handled correctly within the loop or before it.)_

### 1.2. Avoid Creating `collidables` Array in `PlayingState`

**Files:** `src/fsm/PlayingState.ts`, `src/managers/CollisionManager.ts`

**Problem:** A new `collidables` array is created on every frame in `PlayingState.update()` by spreading multiple arrays.

**Solution:**

1.  Modify the `CollisionManager.checkCollisions` method to accept separate arrays for different types of game objects (player, particles, guardians).
2.  Update the call site in `PlayingState.update()` to pass the arrays directly without creating a new one.

**Current `checkCollisions` Signature:**

```typescript
// src/managers/CollisionManager.ts:59
public checkCollisions(objects: Exclude<Collidable, Goal>[], goal?: Goal): void
```

**Proposed `checkCollisions` Signature:**

```typescript
// src/managers/CollisionManager.ts
public checkCollisions(
    player: Player,
    particles: Particle[],
    guardians: Guardian[],
    goal?: Goal
): void
```

**Current Call in `PlayingState`:**

```typescript
// src/fsm/PlayingState.ts:85
const collidables = [
  this.game.player,
  ...this.game.particleManager.getParticles(),
  ...this.game.guardians,
];
this.game.collisionManager.checkCollisions(collidables, this.game.goal);
```

**Proposed Call in `PlayingState`:**

```typescript
// src/fsm/PlayingState.ts
this.game.collisionManager.checkCollisions(
  this.game.player,
  this.game.particleManager.getParticles(),
  this.game.guardians,
  this.game.goal
);
```

## Phase 2: Quadtree for Collision Detection (Long-Term)

This is a more significant architectural change that will provide a scalable solution for collision detection.

### 2.1. Create a `Quadtree` Class

**New File:** `src/lib/Quadtree.ts`

**Details:**

- The class should handle the recursive subdivision of the game space.
- It will need methods like `insert(object)` and `query(range)`, where `range` is a rectangular area.
- Each node in the quadtree should store a list of objects and have references to its four children.

### 2.2. Integrate Quadtree into `CollisionManager`

**File:** `src/managers/CollisionManager.ts`

**Details:**

1.  Instantiate the `Quadtree` in the `CollisionManager`'s constructor, passing in the canvas boundaries.
2.  In `checkCollisions`, on every frame:
    a. Clear the quadtree.
    b. Insert all collidable objects (player, particles, guardians) into the quadtree.
    c. For each object, query the quadtree to get a list of potential collision candidates in its vicinity.
    d. Perform the more precise circle-to-circle collision check only on this smaller list of candidates.

### 2.3. Refactor `checkCollisions` Logic

**File:** `src/managers/CollisionManager.ts`

**Details:**

- The main nested loop that iterates through all objects will be replaced by a loop that iterates through each object and queries the quadtree.
- This will dramatically reduce the number of collision checks performed each frame.

# Game Performance Optimization Plan

This document outlines a plan to address performance bottlenecks identified in the game's hot loop.

## High-Priority Optimizations

### 1. Optimize Seamless Particle Drawing in `ParticleManager.draw()`

- **Issue**: The current implementation for seamless particle wrapping in `ParticleManager.draw()` can result in up to nine draw calls for a single particle, which is inefficient.
- **File**: `src/managers/ParticleManager.ts`
- **Lines**: 40-77
- **Proposed Solution**: Implement a more efficient "toroidal" or "wrapping" canvas effect. A simple and effective optimization is to check if the particle is on screen before attempting to draw the "ghost" particles. This will significantly reduce the number of draw calls.

### 2. Reduce Object Allocation in `CollisionManager.getWrappedPositions()`

- **Issue**: This method creates new `Vector2` objects for each wrapped position of a particle during collision checks, leading to frequent garbage collection and potential performance stuttering.
- **File**: `src/managers/CollisionManager.ts`
- **Lines**: 45-74
- **Proposed Solution**: To avoid garbage collection, pre-allocate a pool of `Vector2` objects and reuse them. Alternatively, refactor the logic to pass positions by reference or as simple `{x, y}` objects.

### 3. Optimize Particle Removal in `ParticleManager.update()`

- **Issue**: The use of `this.particles.splice(i, 1)` to remove dead particles is inefficient for large arrays as it requires re-indexing all subsequent elements.
- **File**: `src/managers/ParticleManager.ts`
- **Lines**: 34-36
- **Proposed Solution**: Implement the "swap and pop" technique. When a particle is marked for removal, swap it with the last particle in the array and then remove the last element. This is an O(1) operation and is much more performant.

## Medium-Priority Optimizations

### 1. Monitor Collision Resolution Passes in `CollisionManager.checkCollisions()`

- **Issue**: The collision manager uses multiple passes to resolve collisions, which can be computationally expensive if many objects are colliding simultaneously.
- **File**: `src/managers/CollisionManager.ts`
- **Lines**: 88-100
- **Proposed Solution**: While not an immediate issue, it would be beneficial to log how many resolution passes are typically executed. If the number is consistently high, further optimization of the collision resolution logic might be necessary. This is more of a monitoring task for now.

# ECS Migration Plan

This document outlines the strategy for refactoring the project towards a pure Entity-Component-System (ECS) architecture. The goal is to maximize modularity, data-driven design, and flexibility.

## Phase 1: Foundational Restructuring

This phase focuses on renaming and reorganizing core directories to reflect ECS principles.

- [ ] **Rename `src/managers` to `src/systems`**: This clarifies the role of these classes as logic processors, which is consistent with ECS terminology.
- [ ] **Create `src/components` directory**: This new directory will house all the pure data components that define our game entities.
- [ ] **Deprecate `src/particle-patterns` and `src/particle-emitters`**: These will be replaced by a fully component-based system. The directories will be removed once the new `PatternSystem` is implemented and functional.

## Phase 2: Core Component Implementation

This phase involves breaking down monolithic game objects and concepts into small, reusable, data-only components.

- [ ] **Define Generic Components**:
  - [ ] `PositionComponent`
  - [ ] `VelocityComponent`
  - [ ] `RenderComponent` (could contain data like color, shape, size)
  - [ ] `LifetimeComponent`
- [ ] **Define Player-Specific Components**:
  - [ ] `PlayerInputComponent`
  - [ ] `PlayerTagComponent` (a "tag" component with no data, just to identify the player entity)
- [ ] **Define Emitter & Pattern Components (The "Pure ECS" approach)**:
  - [ ] **`EmitterComponent`**: Contains data about emission rate, particle lifetime, initial velocity, etc.
  - [ ] **`PatternComponent`**: Defines the shape of a particle burst (e.g., `{ type: 'circle', radius: 100, count: 50 }`).
  - [ ] **`TriggerComponent`**: A component to signal a one-shot event, like firing a pattern burst (e.g., `{ triggered: true }`).

## Phase 3: System Implementation

With components in place, we will create systems that contain all game logic, operating on entities that possess specific sets of components.

- [ ] **Implement Core Systems**:
  - [ ] `MovementSystem`: Operates on entities with `PositionComponent` and `VelocityComponent`.
  - [ ] `RenderSystem`: Operates on entities with `PositionComponent` and `RenderComponent`.
  - [ ] `LifetimeSystem`: Operates on entities with `LifetimeComponent`.
  - [ ] `CollisionSystem`: Operates on entities with `PositionComponent` and a `CollidableComponent`.
- [ ] **Implement Emitter & Pattern Systems**:
  - [ ] **`EmitterSystem`**: Operates on entities with an `EmitterComponent`. Responsible for creating new particle entities at a regular interval.
  - [ ] **`PatternSystem`**: Operates on entities with `PatternComponent` and `TriggerComponent`. Responsible for creating a "burst" of new particle entities based on the pattern data.

## Phase 4: Entity Management & Factories

- [ ] **Introduce an `EntityManager`**: A simple class or module to create, destroy, and manage entities and their components.
- [ ] **Create Entity Factories**: Replace the old game object classes with factory functions (e.g., `createPlayer(x, y)`, `createParticle(...)`, `createCircleEmitter(...)`) that assemble entities with the correct components. The `src/game-objects` directory can be repurposed for this, perhaps renamed to `src/entity-factories`.

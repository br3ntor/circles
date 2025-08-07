# Comprehensive ECS Migration Plan

This document outlines the strategy for refactoring the project towards a pure Entity-Component-System (ECS) architecture. This plan incorporates the Event Bus, Input, Audio, and State Management systems for a complete and robust architectural foundation.

## Phase 1: Core Infrastructure

This phase establishes the foundational pillars of the ECS architecture.

- [ ] **Directory Restructuring**:
  - [ ] Rename `src/managers` to `src/systems`.
  - [ ] Create `src/components`.
  - [ ] Create `src/events`.
- [ ] **Implement `EntityManager`**:
  - [ ] Create a central manager for creating and destroying entities.
  - [ ] Implement core methods like `hasComponent(entityId, componentType)` and `queryEntities(componentTypes)`.
- [ ] **Implement `EventBus`**:
  - [ ] Create a global event bus for system-to-system communication.
  - [ ] It will allow systems to subscribe to events and publish new ones, ensuring they remain decoupled.

## Phase 2: Foundational Systems & State Management

This phase focuses on systems that manage the overall game state and handle external inputs.

- [ ] **Implement `TimeSystem`**:
  - [ ] Manages global time, delta time, and time scaling (for effects like slow-motion).
  - [ ] Provides a single source of truth for all time-related logic.
- [ ] **Implement `InputSystem`**:
  - [ ] Replaces the old `InputManager`.
  - [ ] Captures raw browser inputs and translates them into events (e.g., `PauseGameEvent`) or components (e.g., `InputComponent`).
- [ ] **Integrate Finite State Machine (FSM)**:
  - [ ] Create a `GameStateSystem` to manage the existing FSM (`MainMenuState`, `PlayingState`, etc.).
  - [ ] It will listen for events to trigger state transitions and will be responsible for enabling/disabling other systems based on the current game state.
- [ ] **Implement `AudioSystem`**:
  - [ ] Replaces the old `AudioManager`.
  - [ ] Subscribes to game events from the `EventBus` (e.g., `ParticleCollisionEvent`) and plays the appropriate sounds.

## Phase 3: Component-ization & Gameplay Systems

This phase involves migrating core gameplay logic and objects to the ECS pattern.

- [ ] **Define Core Components**:
  - [ ] `PositionComponent`, `VelocityComponent`, `RenderComponent`, `CollisionComponent`.
  - [ ] `LifetimeComponent`, `TimerComponent` (for cooldowns/temporary effects).
  - [ ] `HealthComponent` (for any destructible entity).
  - [ ] `PlayerTagComponent`, `EnemyTagComponent`.
- [ ] **Implement Core Gameplay Systems**:
  - [ ] `MovementSystem`: Operates on entities with `Position` and `Velocity`.
  - [ ] `RenderSystem`: Operates on entities with `Position` and `Render`.
  - [ ] `CollisionSystem`: Operates on entities with `Position` and `Collision`. Publishes collision events to the `EventBus`.
  - [ ] `LifetimeSystem`: Operates on entities with `Lifetime`.
- [ ] **Implement Pure ECS Emitter/Pattern System**:
  - [ ] Define `EmitterComponent` (for continuous streams) and `PatternComponent` (for bursts).
  - [ ] Define `TriggerComponent` to activate one-shot patterns.
  - [ ] Create `EmitterSystem` and `PatternSystem` to handle particle creation.
- [ ] **Implement `CleanupSystem`**:
  - [ ] A dedicated system that runs at the end of the frame to remove entities marked for deletion (e.g., those with zero health or expired timers).

## Phase 4: Content Migration & Cleanup

This final phase focuses on replacing old structures with the new ECS patterns and removing deprecated code.

- [ ] **Create Entity Factories**:
  - [ ] Create a new directory `src/entity-factories`.
  - [ ] Implement a configuration-driven approach for creating entities (e.g., `createEntity(entityManager, config)`).
- [ ] **Full Migration**:
  - [ ] Refactor level configurations to use the new entity factories.
  - [ ] Ensure all game logic is handled by systems and all data resides in components.
- [ ] **Cleanup**:
  - [ ] Delete the `src/game-objects` directory.
  - [ ] Delete the `src/particle-patterns` directory.
  - [ ] Delete the `src/particle-emitters` directory.

# Comprehensive ECS Migration Plan

This document outlines the strategy for refactoring the project towards a pure Entity-Component-System (ECS) architecture. This plan incorporates the Event Bus, Input, Audio, and State Management systems for a complete and robust architectural foundation.

## Phase 1: Core Infrastructure

This phase establishes the foundational pillars of the ECS architecture.

- [x] **Directory Restructuring**:
  - [x] Rename `src/managers` to `src/systems`.
  - [x] Create `src/components`.
  - [x] Create `src/events`.
- [x] **Implement `EntityManager`**:
  - [x] Create a central manager for creating and destroying entities.
  - [x] Implement core methods like `hasComponent(entityId, componentType)` and `queryEntities(componentTypes)`.
- [x] **Implement `EventBus`**:
  - [x] Create a global event bus for system-to-system communication.
  - [x] It will allow systems to subscribe to events and publish new ones, ensuring they remain decoupled.

## Phase 2: Foundational Systems & State Management

This phase focuses on systems that manage the overall game state and handle external inputs.

- [x] **Implement `TimeSystem`**:
  - [x] Manages global time, delta time, and time scaling (for effects like slow-motion).
  - [x] Provides a single source of truth for all time-related logic.
- [x] **Implement `InputSystem`**:
  - [x] Replaces the old `InputManager`.
  - [x] Captures raw browser inputs and translates them into events (e.g., `PauseGameEvent`) or components (e.g., `InputComponent`).
- [x] **Integrate Finite State Machine (FSM)**:
  - [x] Create a `GameStateSystem` to manage the existing FSM (`MainMenuState`, `PlayingState`, etc.).
  - [x] It will listen for events to trigger state transitions and will be responsible for enabling/disabling other systems based on the current game state.
- [x] **Implement `AudioSystem`**:
  - [x] Replaces the old `AudioManager`.
  - [x] Subscribes to game events from the `EventBus` (e.g., `ParticleCollisionEvent`) and plays the appropriate sounds.

## Phase 3: Component-ization & Gameplay Systems

This phase involves migrating core gameplay logic and objects to the ECS pattern.

- [x] **Define Core Components**:
  - [x] `PositionComponent`, `VelocityComponent`, `RenderComponent`, `CollisionComponent`.
  - [x] `LifetimeComponent`, `TimerComponent` (for cooldowns/temporary effects).
  - [x] `HealthComponent` (for any destructible entity).
  - [x] `PlayerTagComponent`, `EnemyTagComponent`.
- [x] **Implement Core Gameplay Systems**:
  - [x] `MovementSystem`: Operates on entities with `Position` and `Velocity`.
  - [x] `RenderSystem`: Operates on entities with `Position` and `Render`.
  - [x] `CollisionSystem`: Operates on entities with `Position` and `Collision`. Publishes collision events to the `EventBus`.
  - [x] `LifetimeSystem`: Operates on entities with `Lifetime`.
- [x] **Implement Pure ECS Emitter/Pattern System**:
  - [x] Define `EmitterComponent` (for continuous streams) and `PatternComponent` (for bursts).
  - [x] Define `TriggerComponent` to activate one-shot patterns.
  - [x] Create `EmitterSystem` and `PatternSystem` to handle particle creation.
- [x] **Implement `CleanupSystem`**:
  - [x] A dedicated system that runs at the end of the frame to remove entities marked for deletion (e.g., those with zero health or expired timers).

## Phase 4: Content Migration & Cleanup

This final phase focuses on replacing old structures with the new ECS patterns and removing deprecated code.

- [x] **Create Entity Factories**:
  - [x] Create a new directory `src/entity-factories`.
  - [x] Implement a configuration-driven approach for creating entities (e.g., `createEntity(entityManager, config)`).
- [x] **Full Migration**:
  - [x] Refactor level configurations to use the new entity factories.
  - [x] Ensure all game logic is handled by systems and all data resides in components.
- [x] **Cleanup**:
  - [x] Delete the `src/game-objects` directory.
  - [x] Delete the `src/particle-patterns` directory.
  - [x] Delete the `src/particle-emitters` directory.

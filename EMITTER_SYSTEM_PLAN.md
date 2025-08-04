# Emitter System Evolution: Detailed Plan

This document outlines the two-phase plan to complete the particle emitter system refactor. The goal is to create a unified, flexible, and powerful system for all particle creation, paving the way for advanced, dynamic effects.

---

## Phase 1: Complete the Decoupling (`PatternBurstEmitter`)

This phase focuses on fully replacing the legacy `ParticlePattern` factory system with a modern emitter-based approach.

### 1.1. Create the `PatternBurstEmitter`

- **Objective:** Develop a new emitter class, `PatternBurstEmitter`, responsible for creating an entire pattern of particles in a single "burst."
- **Key Features:**
  - It will be a "one-shot" emitter by default, firing once at the start of a level.
  - It will also be configurable to fire on a timer, allowing for repeating pattern bursts.
- **Implementation Steps:**
  1.  Create `src/particle-emitters/PatternBurstEmitter.ts`.
  2.  Define a `PatternBurstEmitterConfig` in `src/particle-emitters/types.ts`, which will include a `pattern` type (e.g., "circle", "star") and pattern-specific properties (e.g., `radius`, `points`).
  3.  Implement the `emit` logic to generate all particles in the specified pattern at once.
  4.  Update `LevelManager` to recognize and instantiate this new emitter type.

### 1.2. Deprecate the Old Pattern System

- **Objective:** Remove the old `ParticlePattern` classes and associated logic from the `LevelManager`.
- **Implementation Steps:**

  1.  Delete the files in `src/particle-patterns/`.
  2.  Remove the `createPattern` call from `LevelManager`.
  3.  Update all level configurations in `src/config/level-configs.ts` to use the new `PatternBurstEmitter` syntax.

- **Outcome:** All particle creation will be consolidated under a single, unified emitter architecture, completing the decoupling goal.

---

## Phase 2: Innovate with Emitter Behaviors

With a clean foundation, this phase focuses on introducing a new layer of dynamic behavior to the system.

### 2.1. Design the `EmitterBehavior` System

- **Objective:** Create a new type of behavior that modifies the properties of an emitter over time.
- **Key Concepts:**
  - **Emitter as Entity:** Treat the emitter as an entity with components (e.g., `position`, `angle`, `rate`).
  - **Behaviors as Systems:** Emitter behaviors will be systems that operate on these components.
- **Implementation Steps:**
  1.  Define an `EmitterBehavior` interface in a new file, `src/emitter-behaviors/types.ts`.
  2.  Create a `BehaviorManager` for emitters or extend the existing one to handle both particle and emitter behaviors.
  3.  Update the `UnifiedEmitter`'s `update` loop to apply its behaviors each frame.

### 2.2. Implement Initial Emitter Behaviors

- **Objective:** Create a few simple behaviors to prove the concept and unlock new creative possibilities.
- **Example Behaviors:**

  - **`SweepBehavior`:** Modifies the emitter's `angle` over time, creating a sweeping arc of particles.
  - **`PulseBehavior`:** Varies the emitter's `rate` over time, creating a pulsing or bursting effect.
  - **`PathBehavior`:** Moves the emitter's `position` along a predefined path.

- **Outcome:** A highly dynamic and compositional effects system that aligns with our long-term ECS goals, allowing for the creation of complex, evolving particle effects with simple, reusable components.

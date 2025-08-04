# Game Architecture Evolution Plan

This document outlines the analysis of the current particle system architecture and a strategic, three-step plan for its evolution. The goal is to resolve immediate architectural conflicts while paving the way for greater flexibility and more complex, emergent behaviors in the future.

---

## 1. Current Architecture Analysis

### What We Have Built

The current particle system is built on a combination of two powerful and common design patterns:

- **Strategy Pattern:** Each `ParticleBehavior` (e.g., `SpiralBehavior`, `WallBehavior`) is a "strategy" that defines how a particle moves. This is highly effective for composing and swapping behaviors.
- **Factory Pattern:** Each `ParticlePattern` (e.g., `SpiralPattern`) is a "factory" responsible for creating and arranging a complex set of particles according to a recipe.

### Architectural Style: State-Based

The logic within our current behaviors is **State-Based**. This means behaviors calculate a particle's exact target position for the next frame and then derive the velocity needed to get there.

- **Pros:** Excellent for precise control over visual patterns (spirals, circles, etc.).
- **Cons:** Can lead to conflicts when different behaviors make conflicting assumptions about a particle's state. This was identified when `WallBehavior` (which teleports position) conflicted with `SpiralBehavior` (which assumes a continuous path relative to a fixed center).

---

## 2. The Three-Step Path Forward

This plan is designed to be executed sequentially, with each step building on the last.

### Step 1: Evolve (Immediate Refactor)

This is a tactical fix to resolve the immediate `WallBehavior` conflict and make the current Strategy/Factory architecture more robust.

- **Action:** The `centerPoint` for behaviors like `SpiralBehavior` and `OrbitBehavior` will be moved from a shared property on the behavior object to a per-particle property (`particle.centerPoint`).
- **Rationale:** This ensures a particle's frame of reference moves with it. When `WallBehavior` teleports a particle, its personal center point will teleport as well, allowing the spiral/orbit pattern to continue smoothly from the new location.
- **Outcome:** The current system becomes more resilient and consistent, allowing for more complex combinations of existing behaviors.

### Step 1.5: Foundational Refactor (The Unified Emitter)

Following the immediate tactical fix, a foundational refactor was completed that serves as the first major step towards the ECS strategic goal.

- **Action:** The `ContinuousPointEmitter` and `GunEmitter` were consolidated into a single, data-driven `UnifiedEmitter`. Configuration properties like `angle`, `speed`, and `spread` were moved into the `EmitterConfig` object.
- **Rationale:** This refactor replaced multiple, specialized classes with a single class whose behavior is defined by its data (its configuration). This is a core principle of ECS and serves as a perfect proof-of-concept for the architecture.
- **Outcome:** A cleaner, more flexible emitter system that reduces code duplication. This sets a strong precedent for future development, such as the proposed "Emitter Behavior" system, which will follow the same principle of separating logic (Behaviors) from data (Emitters).

### Step 2: Architect for the Future (Strategic Goal: ECS)

This step focuses on evolving the underlying architecture to prevent future conflicts and unlock maximum flexibility.

- **Action:** Plan a gradual migration towards an **Entity-Component-System (ECS)** architecture.
- **Rationale:** ECS separates data (Components) from logic (Systems). This fundamental decoupling prevents the class of conflicts we're currently fixing. It allows for near-infinite composition of behaviors by simply adding or removing data components from an entity, which directly serves the long-term vision of a highly dynamic and creative game.
- **Outcome:** A clear roadmap for moving towards a more powerful and scalable architecture without requiring a complete rewrite.

### Step 3: Introduce New Capabilities (Creative Goal: Physics-Based Logic)

With an ECS-like structure in place, we can easily introduce entirely new types of logic.

- **Action:** Plan the implementation of a **Physics-Based** logic set as a new collection of components and systems.
- **Rationale:** A Physics-Based system calculates movement based on forces, mass, and acceleration, leading to more emergent and realistic interactions. ECS is the ideal architecture for this, as physics calculations can be encapsulated within dedicated `PhysicsSystem`s that operate on components like `Mass`, `Force`, and `Velocity`.
- **Outcome:** The ability to mix and match both State-Based (for precise patterns) and Physics-Based (for realistic motion) behaviors, achieving the ultimate level of creative control.

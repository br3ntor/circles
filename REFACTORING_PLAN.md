# ECS Refactoring Plan

## Session Start Prompt

**To be used at the beginning of a new session:**

"We are in the process of refactoring our game from an OOP architecture to an ECS architecture. Your task is to help me incrementally port the functionality from the old system into the new one.

Our workflow is very specific:

1.  For each piece of functionality we want to port (like emitters, particle behaviors, etc.), I will provide you with the relevant code from the old OOP project.
2.  You will analyze the provided code and ask for any other related files you might need to understand the full picture. **Before creating any new components, systems, or types, you must first ask if there is a corresponding file in the old system.**
3.  You will then deconstruct the logic from the old code and integrate it into our new ECS system, creating or modifying components and systems as needed. You should not refactor on your own initiative but instead base your changes on the logic from the code I provide.
4.  We will follow the to-do list below, step by step."

---

## Refactoring To-Do List

- [ ] **Analyze Old Emitter Code**: I will provide the old `Emitter` class code. Analyze it to understand its functionality.
- [ ] **Enhance `EmitterComponent` and `EmitterSystem`**: Based on the old code, refactor the `EmitterComponent` and `EmitterSystem` to be data-driven, allowing the level configuration to specify rich particle properties.
- [ ] **Create `BehaviorComponent`**: Create a new `BehaviorComponent` to define particle behaviors like wall collision and particle-to-particle interaction, based on the behaviors defined in the old particle/emitter code.
- [ ] **Implement `WallCollisionSystem`**: Implement a new system to handle particle-wall interactions as defined in the old system.
- [ ] **Enhance `CollisionSystem`**: Enhance the `CollisionSystem` to handle different collision resolution strategies (e.g., resolve, repel) based on the logic from the old system.
- [ ] **Implement `LightingSystem`**: Implement a `LightingSystem` for the 'lightUp' behavior, replicating the functionality from the old code.
- [ ] **Update Level Configuration**: Update `src/config/ecs/level-configs.ts` to match the old configuration for level 1.
- [ ] **Refactor `MainMenuState`**: Refactor the `MainMenuState` to load and display the level 1 particles as a background.

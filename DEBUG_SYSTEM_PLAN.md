# Debug System Integration Plan

This plan outlines the steps to integrate a debug system into the existing ECS architecture.

## 1. Create the DebugSystem

- Create a new file at `src/systems/DebugSystem.ts`.
- This class will extend the base `System` class.
- It will manage the `lil-gui` instance and the `stats.js` panel.
- It will be responsible for rendering debug information like quadtree bounds and velocity vectors.

## 2. Integrate with the ECS

- The `DebugSystem` will be added to the list of systems in the main game loop.
- It will query entities with relevant components (e.g., `PositionComponent`, `VelocityComponent`) to display debug information.
- The system will read from a `debugSettings` configuration object.

## 3. Refactor Existing Debug Logic

- The old `DebugManager` will be deprecated and its functionality moved into the `DebugSystem`.
- The `game.ts` file will be updated to use the new system instead of the old manager.

## 4. Emitter Controls

- The emitter controls will be re-implemented within the `DebugSystem`.
- The system will query for entities with an `EmitterComponent` and create GUI controls for them.

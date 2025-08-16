# Debug System Refactoring Plan

This plan outlines the steps to refactor the debug settings for better organization and to add live controls for the `CollisionSystem`.

## 1. Reorganize Debug Settings

- In `src/config/debug-settings.ts`, I will group settings by the system they affect. This will make it clearer which flags belong to which system.

## 2. Add Collision System Controls to GUI

- In `src/systems/DebugSystem.ts`, I will create a new folder in the `lil-gui` instance specifically for the `CollisionSystem`.
- I will add controls for each of the `CollisionSystem` flags:
  - `useQuadtree`
  - `useSeamlessWrapping`
  - `useMultipleResolutionPasses`
  - `useVelocityQuadtreeExpansion`

This will allow you to toggle these features on and off in real-time to see their effects.

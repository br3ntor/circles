# Plan: Add Debug Toggles to Collision System

This plan outlines the steps to add debug flags to the `CollisionSystem` to allow for easy toggling of specific features for testing and debugging purposes.

## 1. Create a Centralized Debug Configuration

To keep the debug flags organized and easy to access, we will create a dedicated configuration file.

- **Action:** Create a new file at `src/config/debug-settings.ts`.
- **Contents:** This file will export a `debugSettings` object containing boolean flags for each feature.

```typescript
// src/config/debug-settings.ts
export const debugSettings = {
  // --- Collision System --- //
  // Toggles the quadtree. If false, the system will use brute-force.
  useQuadtree: true,
  // Toggles the seamless wrapping logic for collisions across screen edges.
  useSeamlessWrapping: true,
  // Toggles the multiple resolution passes for handling cascading collisions.
  useMultipleResolutionPasses: true,
  // Toggles the velocity-based expansion of the quadtree query range.
  useVelocityQuadtreeExpansion: true,

  // --- Other Systems --- //
  // (We can add more flags for other systems here in the future)
};
```

## 2. Integrate Debug Flags into `CollisionSystem.ts`

Next, we will import the `debugSettings` into the `CollisionSystem` and use the flags to conditionally execute the relevant logic.

- **Action:** Modify `src/systems/CollisionSystem.ts`.

### Changes Required:

1.  **Import `debugSettings`**:

    ```typescript
    import { debugSettings } from "../config/debug-settings";
    ```

2.  **Control Quadtree vs. Brute-Force**:

    - In the `update` method, modify the condition that chooses the collision detection method. It should now check both `debugSettings.useQuadtree` and the presence of `hasSeamlessBehavior`.

3.  **Control Seamless Wrapping**:

    - In the `getWrappedPositions` generator, add a check at the beginning. If `debugSettings.useSeamlessWrapping` is `false`, the function should only `yield` the object's primary position and then exit.

4.  **Control Multiple Resolution Passes**:

    - In the `update` method, modify the `for` loop for resolution passes. The loop should only run if `debugSettings.useMultipleResolutionPasses` is `true`. If it's `false`, the collision check should only be performed once.

5.  **Control Velocity-Based Quadtree Expansion**:
    - In the `checkCollisionsWithQuadtree` method, wrap the logic that calculates the `velocityExpansion` in a conditional block. If `debugSettings.useVelocityQuadtreeExpansion` is `false`, the `expansion` should be a small, fixed value (e.g., `renderA.radius * 0.1`).

## 3. Final Review

- **Action:** Review the changes to ensure all flags are working as intended and that the default state (all flags `true`) matches the current fully-featured implementation.

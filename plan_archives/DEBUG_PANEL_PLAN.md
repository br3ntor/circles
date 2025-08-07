# Implementation Plan: Runtime Debug Panel

This document outlines the plan for creating a runtime debug panel to help with development and troubleshooting of the particle simulation.

## 1. Goals

- Provide a UI to toggle debugging visualizations on and off.
- Allow for real-time modification of particle behaviors and emitter patterns.
- Display key simulation metrics (e.g., particle count, FPS).
- Be easily collapsible to not obstruct the main view.

## 2. Proposed Library

For a quick and effective implementation, I recommend using a lightweight GUI library like `lil-gui` (the successor to `dat.GUI`). It's simple to integrate and perfect for this kind of debug tool.

## 3. Implementation Steps

### Step 1: Integrate `lil-gui`

1.  **Add the dependency:**
    ```bash
    pnpm add lil-gui
    ```
2.  **Create a `DebugManager.ts`:** This manager will be responsible for creating and managing the debug panel. It will be a singleton to ensure only one panel exists.

### Step 2: Basic Debug Toggles

1.  **Create a `debug-settings.ts` file:** This will hold the state of our debug options.
    ```typescript
    export const debugSettings = {
      showVelocityVectors: false,
      showQuadtreeBounds: false,
      // ... other settings
    };
    ```
2.  **Add toggles to the panel in `DebugManager.ts`:**

    ```typescript
    import { GUI } from "lil-gui";
    import { debugSettings } from "./debug-settings";

    const gui = new GUI();
    gui.add(debugSettings, "showVelocityVectors").name("Show Velocity Vectors");
    gui.add(debugSettings, "showQuadtreeBounds").name("Show Quadtree Bounds");
    ```

### Step 3: Hooking up the Visualizations

1.  **Modify `Renderer.ts`:** The `render` method in the `Renderer` will need to check the `debugSettings` and draw the visualizations if they are enabled.
    - If `debugSettings.showVelocityVectors` is true, loop through all particles and draw a line representing their velocity.
    - If `debugSettings.showQuadtreeBounds` is true, get the quadtree boundaries from `CollisionManager` and render them.

### Step 4: Runtime Control of Behaviors and Patterns

1.  **Expose Emitter/Behavior settings:** In `DebugManager.ts`, add controls to modify properties of the active emitters and particle behaviors. This will likely involve getting the active `LevelManager` and accessing its `EmitterManager` and `BehaviorManager`.
2.  **Example: Changing particle speed:**
    ```typescript
    // In DebugManager.ts, assuming access to the particle manager
    const particleSettings = { speedMultiplier: 1.0 };
    gui.add(particleSettings, "speedMultiplier", 0.1, 5.0).onChange((value) => {
      // Logic to update all particle speeds
    });
    ```

### Step 5: Displaying Metrics

1.  **Add a stats display:** Use a library like `stats.js` or create a simple text display in the debug panel.
2.  **Update metrics in the main game loop:** In the main `update` function, update the display with the current FPS and particle count.

## 4. File Structure

```
src/
|-- managers/
|   |-- DebugManager.ts     # (New) Manages the lil-gui panel
|-- config/
|   |-- debug-settings.ts   # (New) Holds the state of debug options
|-- ... (existing files)
```

This plan provides a clear path to implementing a powerful and flexible debug panel.

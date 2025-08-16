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

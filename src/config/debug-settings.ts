// src/config/debug-settings.ts
export const debugSettings = {
  collisionSystem: {
    // Toggles the quadtree. If false, the system will use brute-force.
    useQuadtree: true,
    // Toggles the seamless wrapping logic for collisions across screen edges.
    useSeamlessWrapping: true,
    // Toggles the multiple resolution passes for handling cascading collisions.
    useMultipleResolutionPasses: true,
    // Toggles the velocity-based expansion of the quadtree query range.
    useVelocityQuadtreeExpansion: true,
  },
  debugSystem: {
    showVelocityVectors: false,
    showQuadtreeBounds: false,
  },
  // Metrics that are updated at runtime
  metrics: {
    collisionPasses: 0,
    particleCount: 0,
  },
};

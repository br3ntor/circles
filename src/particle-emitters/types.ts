import { BehaviorConfig } from "../config/level-configs";
import { Vector2 } from "../game-objects/Vector2";
import { Range } from "../lib/utils";

/**
 * Defines the contract for all particle emitters.
 */
export interface Emitter {
  /**
   * The central position of the emitter.
   */
  position: Vector2;

  /**
   * Called every frame to update the emitter's state and potentially create particles.
   * @param deltaTime The time elapsed since the last frame, in seconds.
   */
  update(deltaTime: number): void;

  /**
   * Determines if the emitter has completed its lifecycle (e.g., finite duration).
   * @returns True if the emitter should be removed, false otherwise.
   */
  isFinished(): boolean;
}

/**
 * A configuration object used to define and create a new Emitter instance.
 * This allows for creating complex emitters from a level configuration file.
 */
export interface EmitterConfig {
  type: "ContinuousSpiral" | "Gun"; // The type of emitter to create.
  position: { x: number; y: number }; // The world-space position of the emitter.
  rate: number; // The number of particles to emit per second.
  duration?: number; // Optional. The total time the emitter is active, in seconds.
  particleOptions: {
    behaviors: BehaviorConfig[]; // Behaviors to assign to each new particle.
    size?: number | (() => number) | Range; // The size of the emitted particles.
    color?: string | (() => string); // The color of the emitted particles.
    lifetime?: number; // Optional. How long each particle lives, in seconds.
  };
}

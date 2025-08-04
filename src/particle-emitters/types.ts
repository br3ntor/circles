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
  position: { x: number; y: number };
  rate: number;
  duration?: number;
  direction?: { x: number; y: number };
  angle?: number; // 0-1, where 0 is right and it proceeds clockwise
  spread?: number; // in degrees
  particleOptions: {
    behaviors: BehaviorConfig[];
    size?: number | (() => number) | Range;
    color?: string | (() => string);
    lifetime?: number;
    speed?: number;
  };
}

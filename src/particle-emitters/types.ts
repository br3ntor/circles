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
interface EmitterConfigBase {
  position: { x: number; y: number };
  rate: number;
  duration?: number;
  particleOptions: {
    behaviors: BehaviorConfig[];
    size?: number | (() => number) | Range;
    color?: string | (() => string);
    lifetime?: number;
  };
}

export interface ContinuousPointEmitterConfig extends EmitterConfigBase {
  type: "ContinuousPoint";
}

export interface GunEmitterConfig extends EmitterConfigBase {
  type: "Gun";
  direction: { x: number; y: number };
  spread?: number; // in degrees
}

export type EmitterConfig = ContinuousPointEmitterConfig | GunEmitterConfig;

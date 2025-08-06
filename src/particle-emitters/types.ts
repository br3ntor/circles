import { BehaviorConfig } from "../particle-behaviors/types";
import { Vector2 } from "../game-objects/Vector2";
import { Range } from "../lib/utils";

/**
 * Defines the contract for all particle emitters.
 */
export interface Emitter {
  /**
   * The configuration object that defines the emitter's behavior.
   */
  config: EmitterConfig;

  /**
   * The central position of the emitter.
   */
  position: Vector2;

  /**
   * Called every frame to update the emitter's state and potentially create particles.
   * @param deltaTime The time elapsed since the last frame, in seconds.
   */
  update(deltaTime: number, time: number): void;

  /**
   * Determines if the emitter has completed its lifecycle (e.g., finite duration).
   * @returns True if the emitter should be removed, false otherwise.
   */
  isFinished(): boolean;

  /**
   * Optional method for emitters that support manual, one-shot emissions.
   */
  emit?(): void;

  /**
   * Stops the emitter from emitting particles.
   */
  stop(): void;

  /**
   * Starts the emitter, allowing it to emit particles.
   */
  start(): void;
}

/**
 * A configuration object used to define and create a new Emitter instance.
 * This allows for creating complex emitters from a level configuration file.
 */
interface BaseEmitterConfig {
  position: Vector2 | (() => Vector2);
  duration?: number;
  particleOptions: {
    behaviors: BehaviorConfig[];
    radius?: number | (() => number) | Range;
    color?: string | (() => string);
    lifetime?: number;
    speed?: number;
    velocity?: { x: number; y: number } | (() => Vector2);
  };
}

export interface ParticleEmitterConfig extends BaseEmitterConfig {
  type: "unified";
  rate: number;
  direction?: { x: number; y: number };
  angle?: number; // 0-1, where 0 is right and it proceeds clockwise
  spread?: number; // in degrees
}

/**
 * Configuration for a PatternBurstEmitter.
 */
export interface PatternEmitterConfig extends BaseEmitterConfig {
  type: "pattern";
  pattern: "circle" | "star" | "wave" | "spiral" | "random" | "orbit";
  patternConfig: any; // This will be defined more strictly later
  rate?: number; // Optional: for repeating bursts
}

export type EmitterConfig = ParticleEmitterConfig | PatternEmitterConfig;

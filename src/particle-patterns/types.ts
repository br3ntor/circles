import { Particle } from "../game-objects";
import { ParticleBehavior } from "../game-objects/types";

export interface PatternCreatorInput {
  behaviors: ParticleBehavior[];
  options: any;
  canvas: HTMLCanvasElement;
  goal: { x: number; y: number; radius: number };
  particleCount?: number;
}

export interface RandomPatternConfig {
  pattern: "random";
  count?: number;
  density?: number;
}

export interface CirclePatternConfig {
  pattern: "circle";
  count: number;
  radius: number;
}

export interface OrbitPatternConfig {
  pattern: "orbit";
  count: number;
  radiusX: number;
  radiusY: number;
}

export interface SpiralPatternConfig {
  pattern: "spiral";
  count: number;
  spiralDensity?: number;
  angleStep?: number;
}

export interface StarPatternConfig {
  pattern: "star";
  count: number;
  numArms?: number;
  armLength?: number;
}

export interface WavePatternConfig {
  pattern: "wave";
  count: number;
  amplitude: number;
  frequency: number;
  yOffset: number;
  xOffset?: number;
}

export type PatternConfig =
  | RandomPatternConfig
  | CirclePatternConfig
  | OrbitPatternConfig
  | SpiralPatternConfig
  | StarPatternConfig
  | WavePatternConfig;

export interface IPattern {
  create(input: PatternCreatorInput, config: PatternConfig): Particle[];
}

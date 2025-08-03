import { CollisionBehaviorMode } from "../particle-behaviors/CollisionBehavior";
import { LightingBehaviorMode } from "../particle-behaviors/LightingBehavior";
import { WallBehaviorMode } from "../particle-behaviors/WallBehavior";
import { Range } from "../lib/utils";
import { EmitterConfig } from "../particle-emitters/types";
import { ColorSchemeName, getRandomColorFromScheme } from "./color-schemes";

export type Pattern =
  | "random"
  | "spiral"
  | "star"
  | "circle"
  | "waves"
  | "orbit";

export type BehaviorType =
  | "wall"
  | "collision"
  | "orbit"
  | "spiral"
  | "wave"
  | "randomMovement"
  | "fadeOut"
  | "lighting"
  | "experimental"
  | "sinusoidal"
  | "goalCollision";

export type WallBehaviorConfig = {
  type: "wall";
  mode: WallBehaviorMode;
};
export type CollisionBehaviorConfig = {
  type: "collision";
  mode?: CollisionBehaviorMode;
};
export type OrbitBehaviorConfig = {
  type: "orbit";
  radius: number;
  speed: number;
};
export type SpiralBehaviorConfig = {
  type: "spiral";
  // initialRadius: number;
  growthRate: number;
  rotationSpeed: number;
};
export type WaveBehaviorConfig = {
  type: "wave";
  amplitude: number;
  frequency: number;
  speed: number;
  yOffset?: number;
};
export type RandomMovementBehaviorConfig = {
  type: "randomMovement";
  intensity: number;
  turnSpeed: number;
};
export type FadeOutBehaviorConfig = {
  type: "fadeOut";
  lifespan: number;
};

export type LightingBehaviorConfig = {
  type: "lighting";
  mode?: LightingBehaviorMode;
};

export type ExperimentalBehaviorConfig = {
  type: "experimental";
  turnSpeed?: number;
};

export type SinusoidalMovementBehaviorConfig = {
  type: "sinusoidal";
  amplitude?: number;
  frequency?: number;
  yOffset?: number;
};

export type GoalCollisionBehaviorConfig = {
  type: "goalCollision";
  bounce?: boolean;
};

export type BehaviorConfig =
  | WallBehaviorConfig
  | CollisionBehaviorConfig
  | OrbitBehaviorConfig
  | SpiralBehaviorConfig
  | WaveBehaviorConfig
  | RandomMovementBehaviorConfig
  | FadeOutBehaviorConfig
  | LightingBehaviorConfig
  | ExperimentalBehaviorConfig
  | SinusoidalMovementBehaviorConfig
  | GoalCollisionBehaviorConfig;

// Pattern Configurations
export type SpiralPatternConfig = {
  spiralDensity?: number;
  angleStep?: number;
};

export type WavePatternConfig = {
  amplitude: number;
  frequency: number;
  yOffset: number;
  xOffset?: number;
};

export type RandomPatternConfig = {
  density?: number;
};

export type PatternConfigMap = {
  spiral: SpiralPatternConfig;
  random: RandomPatternConfig;
  star: never;
  circle: never;
  waves: WavePatternConfig;
  orbit: never;
};

export interface PatternInstanceConfig<P extends Pattern = Pattern> {
  pattern: P;
  patternConfig?: PatternConfigMap[P];
  behaviors: BehaviorConfig[];
  particleCount?: number;
  radius?: number | Range;
  color?: () => string;
  vx?: () => number;
  vy?: () => number;
}

export interface LevelConfig {
  globalPatternBehaviors?: BehaviorConfig[];
  patterns: PatternInstanceConfig[];
  emitters?: EmitterConfig[];
  music?: string;
  colorScheme: ColorSchemeName;
}

export const levels: LevelConfig[] = [
  {
    music: "level1",
    colorScheme: "obsidian",
    patterns: [],
    emitters: [
      {
        type: "ContinuousPoint",
        position: { x: window.innerWidth / 2, y: window.innerHeight / 2 },
        rate: 20, // particles per second
        particleOptions: {
          behaviors: [
            { type: "randomMovement", intensity: 50, turnSpeed: 5 },
            // { type: "spiral", growthRate: 10, rotationSpeed: 1 },
            // { type: "wall", mode: "teleport" },
          ],
          size: 8,
          color: () => getRandomColorFromScheme("obsidian"),
        },
      },
      {
        type: "Gun",
        position: { x: window.innerWidth - 50, y: window.innerHeight / 2 },
        direction: { x: -1, y: 0 },
        spread: 45, // 45 degrees
        rate: 5, // particles per second
        particleOptions: {
          behaviors: [
            // { type: "fadeOut", lifespan: 999 }, // Lifespan is required by config but unused by new behavior
            // { type: "wall", mode: "collide" },
          ],
          size: 5,
          color: "white",
          lifetime: 3, // 3 seconds
        },
      },
    ],
  },
  // {
  //   music: "level1",
  //   colorScheme: "gemstone",
  //   patterns: [
  //     {
  //       pattern: "random",
  //       patternConfig: {
  //         density: 0.5,
  //       },
  //       behaviors: [
  //         { type: "collision", mode: "resolve" },
  //         { type: "lighting", mode: "lightUp" },
  //         { type: "wall", mode: "collide" },
  //       ],
  //       radius: { min: 10, max: 60 },
  //       vx: () => (Math.random() - 0.5) * 100,
  //       vy: () => (Math.random() - 0.5) * 100,
  //       color: () => getRandomColorFromScheme("gemstone"),
  //     },
  //   ],
  // },
  // {
  //   music: "level2",
  //   colorScheme: "celestial",
  //   patterns: [
  //     {
  //       pattern: "random",
  //       patternConfig: {
  //         density: 0.2,
  //       },
  //       behaviors: [
  //         { type: "collision", mode: "resolve" },
  //         { type: "lighting", mode: "lightUp" },
  //         { type: "wall", mode: "teleport" },
  //       ],
  //       radius: { min: 10, max: 30 },
  //       vx: () => -randInt(60, 70),
  //       vy: () => (Math.random() - 0.5) * 50,
  //       color: () => getRandomColorFromScheme("celestial"),
  //     },
  //   ],
  // },
  // {
  //   music: "level1",
  //   patterns: [
  //     {
  //       pattern: "random",
  //       patternConfig: {
  //         density: 0.11,
  //       },
  //       behaviors: [],
  //       particleCount: 1,
  //       radius: { min: 10, max: 60 },
  //     },
  //   ],
  // },

  // {
  //   music: "level2",
  //   globalBehaviors: [{ type: "wall", mode: "teleport" }],
  //   patterns: [
  //     {
  //       pattern: "waves",
  //       patternConfig: {
  //         amplitude: -1,
  //         frequency: 0.5,
  //         yOffset: 0,
  //       },
  //       behaviors: [
  //         { type: "sinusoidal", amplitude: -1, frequency: 0.5, yOffset: 0 },
  //       ],
  //       particleCount: 5,
  //       color: () => "red",
  //       vx: () => -30,
  //       vy: () => 0,
  //     },
  //     {
  //       pattern: "waves",
  //       patternConfig: {
  //         amplitude: -1,
  //         frequency: 0.5,
  //         yOffset: 0,
  //         xOffset: 300,
  //       },
  //       behaviors: [
  //         { type: "sinusoidal", amplitude: -1, frequency: 0.5, yOffset: 0 },
  //       ],
  //       particleCount: 5,
  //       color: () => "green",
  //       vx: () => 0,
  //     },
  //     {
  //       pattern: "waves",
  //       patternConfig: {
  //         amplitude: -1,
  //         frequency: 0.5,
  //         yOffset: 0,
  //         xOffset: 500,
  //       },
  //       behaviors: [
  //         { type: "sinusoidal", amplitude: -1, frequency: 0.5, yOffset: 0 },
  //       ],
  //       particleCount: 5,
  //       color: () => "blue",
  //       vx: () => 30,
  //       vy: () => 0,
  //     },
  //   ],
  // },
  // {
  //   music: "level1",
  //   globalBehaviors: [
  //     { type: "wall", mode: "teleport" },
  //     { type: "collision", mode: "resolve" },
  //     { type: "lighting", mode: "lightUp" },
  //   ],
  //   patterns: [
  //     {
  //       pattern: "random",
  //       behaviors: [],
  //       particleCount: 20,
  //       radius: () => 30,
  //       color: () => "red",
  //       vx: () => (Math.random() - 0.5) * 200,
  //       vy: () => (Math.random() - 0.5) * 200,
  //     },
  //     {
  //       pattern: "random",
  //       behaviors: [],
  //       particleCount: 20,
  //       radius: () => 30,
  //       color: () => "blue",
  //       vx: () => (Math.random() - 0.5) * 200,
  //       vy: () => (Math.random() - 0.5) * 200,
  //     },
  //   ],
  // },
];

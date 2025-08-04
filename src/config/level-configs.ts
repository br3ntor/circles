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
  fadeDuration?: number;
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
  // Level 1
  // Two big bouncy balls and many small balls
  // {
  //   colorScheme: "aurora",
  //   globalPatternBehaviors: [
  //     { type: "collision", mode: "resolve" },
  //     { type: "lighting", mode: "lightUp" },
  //   ],
  //   patterns: [
  //     {
  //       pattern: "random",
  //       behaviors: [{ type: "wall", mode: "collide" }],
  //       particleCount: 2,
  //       radius: 100,
  //       color: () => getRandomColorFromScheme("aurora"),
  //       vx: () => (Math.random() < 0.5 ? 50 : 250),
  //       vy: () => (Math.random() < 0.5 ? 250 : 50),
  //     },
  //     {
  //       pattern: "random",
  //       behaviors: [{ type: "wall", mode: "teleport" }],
  //       particleCount: 20,
  //       radius: 20,
  //       color: () => getRandomColorFromScheme("aurora"),
  //       vx: () => (Math.random() - 0.5) * 100,
  //       vy: () => (Math.random() - 0.5) * 250,
  //     },
  //   ],
  // },
  // Level 2
  {
    music: "level1",
    colorScheme: "obsidian",
    patterns: [],
    emitters: [
      {
        position: {
          x: window.innerWidth / 2 + 300,
          y: window.innerHeight / 2 + 200,
        },
        rate: 10, // particles per second
        direction: { x: -1, y: 0 },
        spread: 50,
        particleOptions: {
          behaviors: [
            // { type: "spiral", growthRate: 5, rotationSpeed: 1 },
            // {
            //   type: "wave",
            //   amplitude: 200,
            //   frequency: 0.01,
            //   speed: 200,
            // },
            // { type: "fadeOut", fadeDuration: 0.2 },
            { type: "wall", mode: "collide" },
          ],
          size: 20,
          color: () => getRandomColorFromScheme("obsidian"),
          // lifetime: 1,
          speed: 500,
        },
      },
      // {
      //   type: "Gun",
      //   position: { x: window.innerWidth - 50, y: window.innerHeight / 2 },
      //   direction: { x: -1, y: 0 },
      //   spread: 65, // 45 degrees
      //   rate: 0.8, // particles per second
      //   particleOptions: {
      //     behaviors: [
      //       { type: "fadeOut", lifespan: 999 }, // Lifespan is required by config but unused by new behavior
      //       { type: "wall", mode: "collide" },
      //     ],
      //     size: 50,
      //     color: "white",
      //     lifetime: 3, // 3 seconds
      //   },
      // },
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

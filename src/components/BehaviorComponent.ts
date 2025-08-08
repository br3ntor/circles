import {
  CollisionBehaviorMode,
  LightingBehaviorMode,
  WallBehaviorMode,
} from "../config/ecs/types";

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
  wanderOffset?: number;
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

export class BehaviorComponent {
  constructor(public behaviors: BehaviorConfig[]) {}
}

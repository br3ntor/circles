import { Vector2 } from "../lib/Vector2";
import { ColorSchemeName } from "../config/color-schemes";

export type Dynamic<T> = T | ((width: number, height: number) => T);
export type Factory<T> = T | (() => T);

export type PositionComponentConfig = {
  x: Dynamic<number>;
  y: Dynamic<number>;
};
export type VelocityComponentConfig = { velocity: Factory<Vector2> };
export type RenderComponentConfig = {
  color: Factory<string>;
  radius: Factory<number>;
  opacity?: number;
  isVisible?: boolean;
  isLit?: boolean;
  fillOpacity?: number | null;
};
import { BehaviorConfig } from "../components/BehaviorComponent";
export type BehaviorComponentConfig = { behaviors: BehaviorConfig[] };
export type EmitterComponentConfig = {
  emissionRate: number;
  particleOptions: EntityConfig;
};
export type LifetimeComponentConfig = { duration: number };
export type WallCollisionComponentConfig = { mode: string };
export type FollowMouseComponentConfig = Record<string, never>;
export type ClickableComponentConfig = { onClick: () => void };
export type BoundingBoxComponentConfig = { width: number; height: number };
export type PlayerTagComponentConfig = Record<string, never>;
export type EnemyTagComponentConfig = Record<string, never>;

export type LightingComponentConfig = {
  litDuration?: number;
  litOpacity?: number;
  initialOpacity: number;
};

export type AnimatedGradientComponentConfig = {
  colorSchemeName?: ColorSchemeName;
  gradientSpeed?: number;
  colorDensity?: number;
};
export type CollisionIndicatorComponentConfig = Record<string, never>;
export type FadeComponentConfig = {
  duration: number;
  fadeDirection: "in" | "out";
  onComplete?: () => void;
  persist?: boolean;
};
export type FrozenComponentConfig = Record<string, never>;
export type GuardianComponentConfig = {
  goalId: number;
  distance: number;
  angle: number;
  speed: number;
};
export type GuardianConvergeComponentConfig = Record<string, never>;
export type HealthComponentConfig = { health: number };
export type PatternComponentConfig = {
  particleType: string;
  particleCount: number;
  patternType: string;
};
export type PersistentUIComponentConfig = Record<string, never>;
export type SeekBehaviorComponentConfig = { targetId: number };
export type TextComponentConfig = {
  text: string;
  font: string;
  color: string | CanvasGradient;
  alignment?: "left" | "center" | "right";
  shadowColor?: string;
  shadowBlur?: number;
  shadowOffsetX?: number;
  shadowOffsetY?: number;
};
export type TimerComponentConfig = {
  duration: number;
  remaining?: number;
  onComplete: () => void;
};
export type TriggerComponentConfig = Record<string, never>;
export type UIComponentConfig = Record<string, never>;
export type WanderBehaviorComponentConfig = {
  wanderAngle?: number;
  wanderRandomness?: number;
  wanderRate?: number;
};
export type WallComponentConfig = Record<string, never>;

export type ComponentConfig =
  | PositionComponentConfig
  | VelocityComponentConfig
  | RenderComponentConfig
  | BehaviorComponentConfig
  | EmitterComponentConfig
  | LifetimeComponentConfig
  | WallCollisionComponentConfig
  | FollowMouseComponentConfig
  | ClickableComponentConfig
  | BoundingBoxComponentConfig
  | PlayerTagComponentConfig
  | EnemyTagComponentConfig
  | LightingComponentConfig
  | AnimatedGradientComponentConfig
  | CollisionIndicatorComponentConfig
  | FadeComponentConfig
  | FrozenComponentConfig
  | GuardianComponentConfig
  | GuardianConvergeComponentConfig
  | HealthComponentConfig
  | PatternComponentConfig
  | PersistentUIComponentConfig
  | SeekBehaviorComponentConfig
  | TextComponentConfig
  | TimerComponentConfig
  | TriggerComponentConfig
  | UIComponentConfig
  | WanderBehaviorComponentConfig
  | WallComponentConfig;

export type EntityConfig = {
  components: { [componentName: string]: ComponentConfig };
};

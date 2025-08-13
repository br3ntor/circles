import { Vector2 } from "../lib/Vector2";

export type PositionComponentConfig = { x: number; y: number };
export type VelocityComponentConfig = { velocity: Vector2 | (() => Vector2) };
export type RenderComponentConfig = {
  color: string | (() => string);
  radius: number;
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
  | EnemyTagComponentConfig;

export type EntityConfig = {
  components: { [componentName: string]: ComponentConfig };
};

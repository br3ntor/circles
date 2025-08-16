import { Vector2 } from "../lib/Vector2";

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
  | LightingComponentConfig;

export type EntityConfig = {
  components: { [componentName: string]: ComponentConfig };
};

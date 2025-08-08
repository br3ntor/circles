import { EntityConfig } from "../../entity-factories/types";

export interface LevelConfig {
  entities: EntityConfig[];
  music?: string;
}

export type CollisionBehaviorMode = "none" | "repel" | "resolve";
export type LightingBehaviorMode = "none" | "lightUp";
export type WallBehaviorMode =
  | "collide"
  | "teleport"
  | "seamless"
  | "wander"
  | "none";

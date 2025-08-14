import { EntityConfig } from "../../entity-factories/types";

export interface LevelConfig {
  player: (width: number, height: number) => EntityConfig;
  goal: (width: number, height: number) => EntityConfig;
  guardians: (width: number, height: number) => EntityConfig[];
  particles: EntityConfig[];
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

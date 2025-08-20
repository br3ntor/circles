import { EntityConfig } from "../../entity-factories/types";

export interface LevelConfig {
  player: EntityConfig;
  goal: EntityConfig;
  guardians: { count: number };
  particles: EntityConfig[];
  music?: string;
}

export type CollisionBehaviorMode = "none" | "repel" | "resolve";
export type WallBehaviorMode =
  | "collide"
  | "teleport"
  | "seamless"
  | "wander"
  | "none";

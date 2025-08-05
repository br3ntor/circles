import { Range } from "../lib/utils.js";
import { Vector2 } from "./Vector2.js";

export interface IGameObject {
  id: string;
  position: Vector2;
  velocity?: Vector2;
  radius: number;
  color?: string;
  opacity?: number;
  mass?: number;
  fillOpacity?: number;
  initialFillOpacity?: number;
  isLit?: boolean;
  [key: string]: any;
}

export type GuardianState = "orbiting" | "returning" | "returned";

import { IBehavior } from "../managers/BehaviorManager.js";

export interface ParticleBehavior extends IBehavior<IGameObject> {
  update(particle: IGameObject, deltaTime: number, time: number): void;
  handleCollision?(
    particle: IGameObject,
    other: IGameObject,
    position1: Vector2,
    position2: Vector2
  ): void;
}

export interface ConfigurableParticleOptions {
  vx?: number | (() => number);
  vy?: number | (() => number);
  radius?: number | (() => number) | Range;
  color?: string | (() => string);
  behaviors?: ParticleBehavior[];
  centerPoint?: Vector2;
  mass?: number;
  opacity?: number;
  lifetime?: number;
  isFrozen?: boolean;
}

export interface ParticleOptions {
  vx?: number;
  vy?: number;
  radius?: number;
  color?: string;
  behaviors?: ParticleBehavior[];
  centerPoint?: Vector2;
  mass?: number;
  opacity?: number;
  lifetime?: number;
  isFrozen?: boolean;
}

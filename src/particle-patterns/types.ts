import { Particle } from "../game-objects";
import { ParticleBehavior } from "../game-objects/types";

export interface PatternCreatorInput {
  behaviors: ParticleBehavior[];
  options: any;
  canvas: HTMLCanvasElement;
  goal: { x: number; y: number; radius: number };
  particleCount?: number;
}

export interface IPattern {
  create(input: PatternCreatorInput, config: any): Particle[];
}

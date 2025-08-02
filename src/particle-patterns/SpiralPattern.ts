import { Particle, ParticleOptions } from "../game-objects/index.js";
import { SpiralPatternConfig } from "../config/level-configs.js";
import { resolve, randInt } from "../lib/utils.js";
import { IPattern, PatternCreatorInput } from "./types.js";

export class SpiralPattern implements IPattern {
  create(
    {
      particleCount,
      behaviors,
      options,
      x: centerX = window.innerWidth / 2,
      y: centerY = window.innerHeight / 2,
    }: PatternCreatorInput,
    config: SpiralPatternConfig
  ): Particle[] {
    const particles: Particle[] = [];
    const { spiralDensity = 4, angleStep = (Math.PI * 2) / 50 } = config;

    for (let i = 0; i < particleCount; i++) {
      const angle = i * angleStep;
      const distance = i * spiralDensity;
      const x = centerX + Math.cos(angle) * distance;
      const y = centerY + Math.sin(angle) * distance;

      const resolvedOptions: ParticleOptions = {
        ...options,
        vx: resolve(options.vx),
        vy: resolve(options.vy),
        color: resolve(options.color),
        radius: (() => {
          const r = resolve(options.radius);
          if (typeof r === "object") {
            return randInt(r.min, r.max);
          }
          return r;
        })(),
        behaviors,
        centerPoint: resolve(options.centerPoint),
        mass: resolve(options.mass),
        opacity: resolve(options.opacity),
      };

      const particle = new Particle(x, y, resolvedOptions);
      particles.push(particle);
    }
    return particles;
  }
}

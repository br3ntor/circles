import { Particle, ParticleOptions } from "../game-objects/index.js";
import { resolve, randInt } from "../lib/utils.js";
import { IPattern, PatternCreatorInput } from "./types.js";

export class CirclePattern implements IPattern {
  create({
    particleCount,
    behaviors,
    options,
    canvas,
  }: PatternCreatorInput): Particle[] {
    const particles: Particle[] = [];
    const circleRadius = 150;

    for (let i = 0; i < particleCount; i++) {
      const angle = (i / particleCount) * (Math.PI * 2);
      const x = canvas.width / 2 + Math.cos(angle) * circleRadius;
      const y = canvas.height / 2 + Math.sin(angle) * circleRadius;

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
        angle: resolve(options.angle),
        centerPoint: resolve(options.centerPoint),
        distance: resolve(options.distance),
        mass: resolve(options.mass),
        opacity: resolve(options.opacity),
      };

      const particle = new Particle(x, y, resolvedOptions);
      particles.push(particle);
    }
    return particles;
  }
}

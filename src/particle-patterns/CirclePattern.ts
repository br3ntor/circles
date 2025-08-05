import { Particle } from "../game-objects";
import { IPattern, PatternCreatorInput } from "./types";

export class CirclePattern implements IPattern {
  create(
    { behaviors, options, particleCount = 0 }: PatternCreatorInput,
    config: any
  ): Particle[] {
    const particles: Particle[] = [];
    const { radius } = config;
    const angleIncrement = (2 * Math.PI) / particleCount;

    for (let i = 0; i < particleCount; i++) {
      const angle = i * angleIncrement;
      const x = options.centerPoint.x + radius * Math.cos(angle);
      const y = options.centerPoint.y + radius * Math.sin(angle);

      const { color, ...restOptions } = options;
      const finalColor = typeof color === "function" ? color() : color;

      const particle = new Particle(x, y, {
        ...restOptions,
        color: finalColor,
        behaviors,
        vx: options.velocity ? options.velocity.x : 0,
        vy: options.velocity ? options.velocity.y : 0,
      });
      particles.push(particle);
    }
    return particles;
  }
}

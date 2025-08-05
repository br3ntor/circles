import { Particle } from "../game-objects";
import { IPattern, PatternCreatorInput } from "./types";

export class SpiralPattern implements IPattern {
  create(
    { behaviors, options, particleCount = 0 }: PatternCreatorInput,
    config: any
  ): Particle[] {
    const particles: Particle[] = [];
    const { spiralDensity = 4, angleStep = (Math.PI * 2) / 50 } = config;
    const { centerPoint } = options;

    for (let i = 0; i < particleCount; i++) {
      const angle = i * angleStep;
      const distance = i * spiralDensity;
      const x = centerPoint.x + Math.cos(angle) * distance;
      const y = centerPoint.y + Math.sin(angle) * distance;

      const { color, ...restOptions } = options;
      const finalColor = typeof color === "function" ? color() : color;

      const particle = new Particle(x, y, {
        ...restOptions,
        color: finalColor,
        behaviors,
      });
      particles.push(particle);
    }
    return particles;
  }
}

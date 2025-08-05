import { Particle } from "../game-objects";
import { IPattern, PatternCreatorInput } from "./types";

export class WavePattern implements IPattern {
  create(
    { behaviors, options, particleCount = 0, canvas }: PatternCreatorInput,
    config: any
  ): Particle[] {
    const particles: Particle[] = [];
    const { amplitude, frequency, yOffset, xOffset = 0 } = config;

    for (let i = 0; i < particleCount; i++) {
      const x = (i / particleCount) * canvas.width + xOffset;
      const y =
        canvas.height / 2 + yOffset + Math.sin(i * frequency) * amplitude;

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

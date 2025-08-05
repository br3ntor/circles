import { Particle } from "../game-objects";
import { IPattern, PatternCreatorInput } from "./types";

export class StarPattern implements IPattern {
  create(
    { behaviors, options, particleCount = 0 }: PatternCreatorInput,
    config: any
  ): Particle[] {
    const particles: Particle[] = [];
    const { numArms = 5, armLength = 200 } = config;
    const { centerPoint } = options;

    for (let i = 0; i < particleCount; i++) {
      const armIndex = i % numArms;
      const angle = (armIndex * (Math.PI * 2)) / numArms;
      const distance = (i / particleCount) * armLength;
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

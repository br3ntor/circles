import { Particle } from "../game-objects";
import { IPattern, PatternCreatorInput } from "./types";

export class OrbitPattern implements IPattern {
  create(
    { behaviors, options, particleCount = 0 }: PatternCreatorInput,
    config: any
  ): Particle[] {
    const particles: Particle[] = [];
    const { radiusX, radiusY } = config;
    const { centerPoint } = options;

    for (let i = 0; i < particleCount; i++) {
      const angle = Math.random() * Math.PI * 2;
      const x = centerPoint.x + radiusX * Math.cos(angle);
      const y = centerPoint.y + radiusY * Math.sin(angle);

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

import { EntityConfig } from "../entity-factories/types";

export class EmitterComponent {
  constructor(
    public emissionRate: number, // particles per second
    public particleEntity: EntityConfig,
    public timeSinceLastEmission = 0
  ) {}
}

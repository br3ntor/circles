export class EmitterComponent {
  constructor(
    public particleType: string,
    public emissionRate: number, // particles per second
    public timeSinceLastEmission = 0
  ) {}
}

export class WanderBehaviorComponent {
  static get name() { return "WanderBehaviorComponent"; }
  constructor(
    public wanderAngle: number = 0,
    public wanderRandomness: number = 0.5,
    public wanderRate: number = 0.1
  ) {}
}

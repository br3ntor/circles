import { Entity } from "../managers/EntityManager";

export class GuardianComponent {
  static get name() { return "GuardianComponent"; }
  public state: "opening" | "orbiting" | "closing" | "returned" = "opening";
  public maxDistance: number;
  public initialDistance: number;

  constructor(
    public goalId: Entity,
    public distance: number,
    public angle: number, // in radians
    public speed: number
  ) {
    this.initialDistance = distance;
    this.maxDistance = distance;
  }
}

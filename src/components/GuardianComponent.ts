import { Entity } from "../core/EntityManager";

export class GuardianComponent {
  constructor(
    public goalId: Entity,
    public distance: number,
    public angle: number, // in radians
    public speed: number
  ) {}
}

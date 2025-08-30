import { Entity } from "../managers/EntityManager";

export class MenuOptionHoveredEvent {
  constructor(public entityId: Entity) {}
}

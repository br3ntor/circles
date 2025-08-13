import { Entity } from "../systems/EntityManager";

export class MenuOptionHoveredEvent {
  constructor(public entityId: Entity) {}
}

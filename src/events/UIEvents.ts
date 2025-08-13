import { Entity } from "../core/EntityManager";

export class MenuOptionHoveredEvent {
  constructor(public entityId: Entity) {}
}

import { Entity } from "../systems/EntityManager";

export class ChangeStateEvent {
  constructor(public newState: string, public params?: unknown) {}
}

export class MenuOptionHoveredEvent {
  constructor(public entityId: Entity) {}
}

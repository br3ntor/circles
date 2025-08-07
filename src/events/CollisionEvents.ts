import { Entity } from "../systems/EntityManager";

export class CollisionEvent {
  constructor(public entityA: Entity, public entityB: Entity) {}
}

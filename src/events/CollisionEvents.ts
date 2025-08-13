import { Entity } from "../core/EntityManager";

export class CollisionEvent {
  constructor(public entityA: Entity, public entityB: Entity) {}
}

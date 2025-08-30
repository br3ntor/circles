import { Entity } from "../managers/EntityManager";

export class CollisionEvent {
  constructor(public entityA: Entity, public entityB: Entity) {}
}

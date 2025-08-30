import { Entity } from "../managers/EntityManager";

export type LevelSetup = {
  wallEntity: Entity;
  startMessageEntity: Entity;
  particleEntities: Entity[];
  playerEntity: Entity;
  goalEntity: Entity;
  guardianEntities: Entity[];
};

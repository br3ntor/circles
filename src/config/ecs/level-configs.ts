import { LevelConfig } from "./types";
import { Vector2 } from "../../lib/Vector2";
import { getRandomColorFromScheme } from "../color-schemes";
import { EntityConfig } from "../../entity-factories/types";

const particleEntity: EntityConfig = {
  components: {
    RenderComponent: [() => getRandomColorFromScheme("aurora"), 40],
    PositionComponent: { x: 0, y: 0 },
    VelocityComponent: {
      velocity: () =>
        new Vector2((Math.random() - 0.5) * 200, (Math.random() - 0.5) * 200),
    },
    LifetimeComponent: {
      duration: 1000,
    },
    WallCollisionComponent: {
      mode: "collide",
    },
  },
};

export const levels: LevelConfig[] = [
  {
    music: "level1",
    entities: [
      {
        components: {
          EmitterComponent: [2, particleEntity, 0],
          PositionComponent: {
            x: window.innerWidth / 2,
            y: window.innerHeight / 2,
          },
        },
      },
    ],
  },
];

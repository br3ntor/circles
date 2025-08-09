import { LevelConfig } from "./types";
import { Vector2 } from "../../lib/Vector2";
import { getRandomColorFromScheme } from "../color-schemes";
import { EntityConfig } from "../../entity-factories/types";

const particleEntity: EntityConfig = {
  components: {
    RenderComponent: {
      color: () => getRandomColorFromScheme("aurora"),
      radius: 10,
      opacity: 1,
      fillOpacity: 0.3,
      isVisible: true,
      isLit: false,
    },
    PositionComponent: { x: 0, y: 0 },
    VelocityComponent: {
      velocity: () =>
        new Vector2((Math.random() - 0.5) * 500, (Math.random() - 0.5) * 500),
    },
    LifetimeComponent: {
      duration: 1,
    },
    WallBounceComponent: {},
    WallWrapComponent: {},
  },
};

const createRandomParticle = (): EntityConfig => ({
  components: {
    PositionComponent: {
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
    },
    VelocityComponent: {
      velocity: new Vector2(
        (Math.random() - 0.5) * 200,
        (Math.random() - 0.5) * 200
      ),
    },
    RenderComponent: {
      color: getRandomColorFromScheme("aurora"),
      radius: Math.random() * 15 + 5,
      opacity: 1,
      fillOpacity: 0.3,
      isVisible: true,
      isLit: false,
    },
    WallWrapComponent: {},
  },
});

const createRandomParticleSwarm = (count: number): EntityConfig[] => {
  return Array.from({ length: count }, createRandomParticle);
};

const levelOne: LevelConfig = {
  music: "level1",
  entities: createRandomParticleSwarm(100),
};

const levelTwo: LevelConfig = {
  music: "level1",
  entities: [
    {
      components: {
        EmitterComponent: {
          emissionRate: 30,
          particleOptions: particleEntity,
        },
        PositionComponent: {
          x: window.innerWidth / 2,
          y: window.innerHeight / 2,
        },
        FollowMouseComponent: {},
      },
    },
  ],
};

export const levels: LevelConfig[] = [levelOne, levelTwo];

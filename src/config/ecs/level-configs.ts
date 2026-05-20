import { LevelConfig } from "./types";
import { Vector2 } from "../../lib/Vector2";
import { getRandomColorFromScheme } from "../color-schemes";
import { EntityConfig } from "../../entity-factories/types";
import { gameConfig } from "../game-config";

const particleEntity: EntityConfig = {
  components: {
    ParticleComponent: {},
    CollisionComponent: { mode: "resolve" },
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
    LightingComponent: {
      initialOpacity: 0.3,
    },
  },
};

const randomParticleConfig: EntityConfig = {
  components: {
    ParticleComponent: {},
    CollisionComponent: { mode: "resolve" },
    PositionComponent: {
      x: (width, height) => Math.random() * width,
      y: (width, height) => Math.random() * height,
    },
    VelocityComponent: {
      velocity: () =>
        new Vector2((Math.random() - 0.5) * 200, (Math.random() - 0.5) * 200),
    },
    RenderComponent: {
      color: () => getRandomColorFromScheme("aurora"),
      radius: () => Math.random() * 5 + 50,
      opacity: 1,
      fillOpacity: 0.3,
      isVisible: true,
      isLit: false,
    },
    WallBounceComponent: {},
    LightingComponent: {
      initialOpacity: 0.3,
      litDuration: 0.5,
    },
  },
};

const createRandomParticleSwarm = (count: number): EntityConfig[] => {
  return Array.from({ length: count }, () => ({ ...randomParticleConfig }));
};

// Player Config
const playerConfig: EntityConfig = {
  components: {
    CollisionComponent: { mode: "resolve" },
    PositionComponent: { x: 50, y: (width, height) => height / 2 },
    VelocityComponent: { velocity: new Vector2(0, 0) },
    RenderComponent: {
      color: gameConfig.theme.dark.primary,
      radius: gameConfig.player.radius,
      opacity: 1,
      fillOpacity: 1,
      isVisible: true,
      isLit: true,
    },
    PlayerTagComponent: {},
    ClickableComponent: {
      onClick: () => {},
    },
    BoundingBoxComponent: {
      width: 60,
      height: 60,
    },
    ConstrainToBoundsComponent: {},
  },
};

// Goal Config
const goalConfig: EntityConfig = {
  components: {
    GoalComponent: {},
    PositionComponent: {
      x: (width, height) => width - 150,
      y: (width, height) => height / 2,
    },
    RenderComponent: {
      color: gameConfig.theme.dark.primary, // Example color
      radius: gameConfig.goal.radius,
      opacity: 1,
      fillOpacity: 0,
      isVisible: true,
      isLit: false,
    },
  },
};

const levelOne: LevelConfig = {
  music: "level1",
  player: playerConfig,
  goal: goalConfig,
  guardians: { count: 6 },
  particles: createRandomParticleSwarm(2),
};

const levelTwo: LevelConfig = {
  music: "level1",
  player: playerConfig,
  goal: goalConfig,
  guardians: { count: 6 },
  particles: createRandomParticleSwarm(20),
};

const levelThree: LevelConfig = {
  music: "level1",
  player: playerConfig,
  goal: goalConfig,
  guardians: { count: 8 },
  particles: [
    {
      components: {
        EmitterComponent: {
          emissionRate: 30,
          particleOptions: particleEntity,
        },
        PositionComponent: {
          x: (width, height) => width / 2,
          y: (width, height) => height / 2,
        },
      },
    },
  ],
};

export const levels: LevelConfig[] = [levelOne, levelThree, levelTwo];

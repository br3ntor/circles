import { LevelConfig } from "./types";
import { Vector2 } from "../../lib/Vector2";
import { getRandomColorFromScheme } from "../color-schemes";
import { EntityConfig } from "../../entity-factories/types";
import {
  BoundingBoxComponent,
  ClickableComponent,
  PlayerTagComponent,
} from "../../components";
import { EnemyTagComponent } from "../../components/EnemyTagComponent";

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

// Player Config
const playerConfig: EntityConfig = {
  components: {
    PositionComponent: { x: 50, y: window.innerHeight / 2 },
    VelocityComponent: { velocity: new Vector2(0, 0) },
    RenderComponent: {
      color: "#FF0000", // Example color
      radius: 30,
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
  },
};

// Goal Config
const goalConfig: EntityConfig = {
  components: {
    PositionComponent: { x: window.innerWidth - 50, y: window.innerHeight / 2 },
    RenderComponent: {
      color: "#00FF00", // Example color
      radius: 20,
      opacity: 1,
      fillOpacity: 0,
      isVisible: true,
      isLit: false,
    },
  },
};

// Guardian Config
const createGuardianConfig = (angle: number): EntityConfig => {
  const radius = 50;
  const distance = radius;
  const goalPosition = { x: window.innerWidth - 50, y: window.innerHeight / 2 };
  const x = goalPosition.x + Math.cos(angle) * distance;
  const y = goalPosition.y + Math.sin(angle) * distance;

  return {
    components: {
      PositionComponent: { x, y },
      VelocityComponent: { velocity: new Vector2(0, 0) },
      RenderComponent: {
        color: "#FFFF00", // Example color
        radius: 10,
        opacity: 1,
        fillOpacity: 1,
        isVisible: true,
        isLit: false,
      },
      EnemyTagComponent: {},
      // We will add behavior components later
    },
  };
};

const createGuardians = (count: number): EntityConfig[] => {
  const guardians: EntityConfig[] = [];
  const spaceBetween = (Math.PI * 2) / count;
  for (let i = 0; i < count; i++) {
    const angle = i * spaceBetween;
    guardians.push(createGuardianConfig(angle));
  }
  return guardians;
};

const levelOne: LevelConfig = {
  music: "level1",
  player: playerConfig,
  goal: goalConfig,
  guardians: createGuardians(6),
  particles: createRandomParticleSwarm(100),
};

const levelTwo: LevelConfig = {
  music: "level1",
  player: playerConfig,
  goal: goalConfig,
  guardians: createGuardians(8),
  particles: [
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

import { LevelConfig } from "./types";

export const levels: LevelConfig[] = [
  {
    music: "level1",
    entities: [
      {
        components: {
          PatternComponent: {
            particleType: "default",
            particleCount: 30,
            patternType: "random",
          },
          PositionComponent: {
            x: window.innerWidth / 2,
            y: window.innerHeight / 2,
          },
          TriggerComponent: {},
        },
      },
    ],
  },
];

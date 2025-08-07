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
            x: 0,
            y: 0,
          },
          TriggerComponent: {},
        },
      },
    ],
  },
];

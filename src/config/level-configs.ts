import { EmitterConfig } from "../particle-emitters/types";
import { Vector2 } from "../game-objects/Vector2";
import { ColorSchemeName, getRandomColorFromScheme } from "./color-schemes";

export type RandomPatternConfig = {
  density?: number;
};

export interface LevelConfig {
  emitters?: EmitterConfig[];
  music?: string;
  colorScheme: ColorSchemeName;
}

export const levels: LevelConfig[] = [
  {
    music: "level1",
    colorScheme: "aurora",
    emitters: [
      {
        type: "pattern",
        pattern: "random",
        position: { x: 0, y: 0 }, // Position doesn't matter for this pattern
        patternConfig: {
          count: 50,
        },
        particleOptions: {
          behaviors: [
            { type: "wall", mode: "collide" },
            { type: "collision", mode: "resolve" },
            { type: "lighting", mode: "lightUp" },
          ],
          size: { min: 10, max: 40 },
          color: () => getRandomColorFromScheme("aurora"),
          velocity: () =>
            new Vector2(
              (Math.random() - 0.5) * 200,
              (Math.random() - 0.5) * 200
            ),
        },
      },
    ],
  },
];

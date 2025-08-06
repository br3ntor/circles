import { Vector2 } from "../game-objects/Vector2";
import { EmitterConfig } from "../particle-emitters/types";
import { ColorSchemeName, getRandomColorFromScheme } from "./color-schemes";

export interface AnimatedMainMenuConfig {
  emitters?: EmitterConfig[];
  colorScheme: ColorSchemeName;
}

export const animatedMainMenuLevels: AnimatedMainMenuConfig[] = [
  {
    colorScheme: "aurora",
    emitters: [
      {
        type: "pattern",
        pattern: "random",
        position: new Vector2(0, 0), // Position doesn't matter for this pattern
        patternConfig: {
          // density: 0.3,
          count: 20,
        },
        particleOptions: {
          behaviors: [
            { type: "wall", mode: "teleport" },
            { type: "collision", mode: "resolve" },
            { type: "lighting", mode: "lightUp" },
          ],
          radius: 40,
          color: () => getRandomColorFromScheme("aurora"),
          velocity: () =>
            new Vector2(
              (Math.random() - 0.5) * 300,
              (Math.random() - 0.5) * 300
            ),
        },
      },
    ],
  },
];

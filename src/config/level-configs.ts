import { Game } from "../game";
import { EmitterConfig } from "../particle-emitters/types";
import { Vector2 } from "../game-objects/Vector2";
import { ColorSchemeName, getRandomColorFromScheme } from "./color-schemes";

export interface LevelConfig {
  emitters?: EmitterConfig[];
  music?: string;
  colorScheme: ColorSchemeName;
}

export const getLevels = (game: Game): LevelConfig[] => [
  {
    music: "level1",

    colorScheme: "aurora",
    emitters: [
      {
        type: "pattern",
        pattern: "random",
        position: new Vector2(0, 0), // Position doesn't matter for this pattern
        patternConfig: {
          pattern: "random",
          count: 30,
        },
        particleOptions: {
          behaviors: [
            { type: "wall", mode: "collide" },
            { type: "collision", mode: "resolve" },
            { type: "lighting", mode: "lightUp" },
          ],
          radius: 20,
          color: () => getRandomColorFromScheme("aurora"),
          velocity: () =>
            new Vector2(
              (Math.random() - 0.5) * 400,
              (Math.random() - 0.5) * 400
            ),
        },
      },
    ],
  },
  {
    music: "level1",
    colorScheme: "aurora",
    emitters: [
      {
        type: "pattern",
        pattern: "random",
        position: new Vector2(), // Position doesn't matter for this pattern
        patternConfig: {
          pattern: "random",
          // count: 60,
          density: 0.5,
        },
        particleOptions: {
          behaviors: [
            { type: "wall", mode: "collide" },
            { type: "collision", mode: "resolve" },
            { type: "lighting", mode: "lightUp" },
          ],
          radius: 20,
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
  {
    music: "level2",
    colorScheme: "synthwave",
    emitters: [
      {
        type: "pattern",
        pattern: "circle",
        position: () =>
          new Vector2(game.canvas.width / 2, game.canvas.height / 2 + 50),
        patternConfig: {
          pattern: "circle",
          count: 20,
          radius: 150,
        },
        particleOptions: {
          behaviors: [
            { type: "wall", mode: "collide" },
            { type: "collision", mode: "repel" },
            { type: "lighting", mode: "lightUp" },
          ],
          radius: 20,
          color: () => getRandomColorFromScheme("synthwave"),
          velocity: new Vector2(200, 0),
        },
      },
      {
        type: "pattern",
        pattern: "circle",
        position: () =>
          new Vector2(game.canvas.width / 2, game.canvas.height / 2 - 50),
        rate: 3,
        duration: 3,
        patternConfig: {
          pattern: "circle",
          count: 20,
          radius: 150,
        },
        particleOptions: {
          behaviors: [
            { type: "wall", mode: "collide" },
            { type: "collision", mode: "resolve" },
            // { type: "lighting", mode: "lightUp" },
          ],
          radius: 20,
          color: () => getRandomColorFromScheme("synthwave"),
          velocity: new Vector2(200, 0),
          // lifetime: 2,
        },
      },
    ],
  },
];

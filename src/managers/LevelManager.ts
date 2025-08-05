import { Game } from "../game";
import { Guardian, Player } from "../game-objects";
import { getLevels } from "../config/level-configs";
import { PatternEmitter } from "../particle-emitters/PatternEmitter";
import {
  EmitterConfig,
  PatternEmitterConfig,
} from "../particle-emitters/types";
import { CirclePattern } from "../particle-patterns/CirclePattern";
import { RandomPattern } from "../particle-patterns/RandomPatternPoisson";
import { ParticleEmitter } from "../particle-emitters/ParticleEmitter";

export class LevelManager {
  game: Game;
  currentLevel: number;

  constructor(game: Game) {
    this.game = game;
    this.currentLevel = 0;
  }

  loadLevel() {
    const levels = getLevels(this.game);
    const levelConfig = levels[this.currentLevel];
    if (!levelConfig) {
      console.error("Level not found:", this.currentLevel);
      return;
    }

    this.game.guardians = [];
    this.game.player = new Player(50, this.game.canvas.height / 2, 30);
    this.game.goal.fill = false;

    this.loadEmitters(levelConfig);
    this.createGuardians();

    if (levelConfig.colorScheme) {
      this.game.animatedMainMenuManager.setColorScheme(levelConfig.colorScheme);
    }
  }

  createGuardians() {
    const particleCount = 6;
    const spaceBetween = 1 / particleCount;
    let angle = 0;

    for (let i = 0; i < particleCount; i++) {
      const radians = angle * Math.PI * 2;
      const radius = 50;
      const distance = radius;
      const x = this.game.goal.x + Math.cos(radians) * distance;
      const y = this.game.goal.y + Math.sin(radians) * distance;
      const newGuardian = new Guardian(x, y, radius, this.game.goal, radians);
      this.game.guardians.push(newGuardian);
      angle += spaceBetween;
    }
  }

  loadEmitters(levelConfig: ReturnType<typeof getLevels>[0]) {
    if (!levelConfig.emitters) {
      return;
    }

    for (const emitterConfig of levelConfig.emitters) {
      let emitter;
      if (emitterConfig.type === "pattern") {
        let pattern;
        switch (emitterConfig.pattern) {
          case "circle":
            pattern = new CirclePattern();
            break;
          case "random":
            pattern = new RandomPattern();
            break;
          default:
            pattern = new RandomPattern();
        }
        emitter = new PatternEmitter(
          this.game.particleManager,
          emitterConfig as PatternEmitterConfig,
          pattern
        );
      } else {
        emitter = new ParticleEmitter(
          this.game.particleManager,
          emitterConfig as EmitterConfig
        );
      }
      this.game.emitterManager.addEmitter(emitter);
    }
  }

  getCurrentLevelMusic(): string | undefined {
    const levels = getLevels(this.game);
    return levels[this.currentLevel]?.music;
  }

  reset() {
    this.loadLevel();
  }
}

import { Game } from "../game";
import { Guardian, Player, Vector2 } from "../game-objects";
import { levels } from "../config/level-configs";
import { ContinuousPointEmitter } from "../particle-emitters/ContinuousPointEmitter";
import { GunEmitter } from "../particle-emitters/GunEmitter";

export class LevelManager {
  game: Game;
  currentLevel: number;

  constructor(game: Game) {
    this.game = game;
    this.currentLevel = 0;
  }

  loadLevel() {
    const levelConfig = levels[this.currentLevel];
    if (!levelConfig) {
      console.error("Level not found:", this.currentLevel);
      return;
    }

    this.game.guardians = [];
    this.game.player = new Player(50, this.game.canvas.height / 2, 30);
    this.game.goal.fill = false;

    this.game.particleManager.createPattern(levelConfig);
    this.createEmitters(levelConfig);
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

  createEmitters(levelConfig: (typeof levels)[0]) {
    if (!levelConfig.emitters) {
      return;
    }

    for (const emitterConfig of levelConfig.emitters) {
      let emitter;
      switch (emitterConfig.type) {
        case "ContinuousPoint":
          emitter = new ContinuousPointEmitter(
            this.game.particleManager,
            emitterConfig
          );
          break;
        case "Gun":
          const direction = new Vector2(
            emitterConfig.direction.x,
            emitterConfig.direction.y
          );
          emitter = new GunEmitter(
            this.game.particleManager,
            emitterConfig,
            direction,
            emitterConfig.spread
          );
          break;
        default:
          console.error(`Unknown emitter type: ${(emitterConfig as any).type}`);
          continue;
      }
      this.game.emitterManager.addEmitter(emitter);
    }
  }

  getCurrentLevelMusic(): string | undefined {
    return levels[this.currentLevel]?.music;
  }

  reset() {
    this.loadLevel();
  }
}

import { Game } from "../game";
import { UIManager } from "../managers/UIManager";
import ThemeManager from "./ThemeManager";

export class Renderer {
  game: Game;
  ctx: CanvasRenderingContext2D;
  uiManager: UIManager;

  constructor(game: Game) {
    this.game = game;
    this.ctx = game.ctx;
    this.uiManager = UIManager.getInstance();
  }

  draw() {
    const colors = ThemeManager.getThemeColors();
    this.ctx.fillStyle = colors.background;
    this.ctx.fillRect(0, 0, this.game.canvas.width, this.game.canvas.height);

    const state = this.game.stateMachine.currentState;
    if (state) {
      state.draw(this.ctx);
    }

    this.uiManager.drawSoundIcon(this.ctx);
    this.uiManager.drawThemeIcon(this.ctx);
  }
}

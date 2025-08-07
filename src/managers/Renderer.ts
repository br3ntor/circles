import { Game } from "../game";
import { UIManager } from "../managers/UIManager";
import { debugSettings } from "../config/debug-settings";
import { Quadtree } from "../lib/Quadtree";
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

    if (this.game.debugManager) {
      this.drawDebug(this.ctx);
    }
  }

  private drawDebug(ctx: CanvasRenderingContext2D) {
    if (debugSettings.showVelocityVectors) {
      this.drawVelocityVectors(ctx);
    }
    if (debugSettings.showQuadtreeBounds) {
      this.drawQuadtreeBounds(ctx);
    }
  }

  private drawVelocityVectors(ctx: CanvasRenderingContext2D) {
    const particles = this.game.particleManager.getParticles();
    ctx.strokeStyle = "red";
    ctx.lineWidth = 1;
    for (const particle of particles) {
      ctx.beginPath();
      ctx.moveTo(particle.position.x, particle.position.y);
      ctx.lineTo(
        particle.position.x + particle.velocity.x,
        particle.position.y + particle.velocity.y
      );
      ctx.stroke();
    }
  }

  private drawQuadtreeBounds(ctx: CanvasRenderingContext2D) {
    const quadtree = (this.game.collisionManager as any).quadtree;
    if (!quadtree) return;

    ctx.strokeStyle = "rgba(255, 255, 255, 0.2)";
    ctx.lineWidth = 1;

    const drawNode = (node: Quadtree<any>) => {
      const boundary = node.getBoundary();
      ctx.strokeRect(boundary.x, boundary.y, boundary.width, boundary.height);
      if (node.isDivided()) {
        node.getChildren().forEach(drawNode);
      }
    };

    drawNode(quadtree);
  }
}

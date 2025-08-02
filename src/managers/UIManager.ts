import { ScoreManager } from "./ScoreManager";
import { Timer } from "../game-objects/Timer";
import { gameConfig } from "../config/game-config";
import { SoundManager } from "./SoundManager";
import ThemeManager from "./ThemeManager";

export class UIManager {
  private static instance: UIManager;
  private timer: Timer;
  private scoreManager: ScoreManager;
  private soundManager: SoundManager;

  private constructor() {
    this.timer = new Timer();
    this.scoreManager = ScoreManager.getInstance();
    this.soundManager = SoundManager.getInstance();
  }

  public static getInstance(): UIManager {
    if (!UIManager.instance) {
      UIManager.instance = new UIManager();
    }
    return UIManager.instance;
  }

  public setTimer(timer: Timer): void {
    this.timer = timer;
  }

  public drawTimer(ctx: CanvasRenderingContext2D): void {
    const elapsedTime = this.timer.getElapsedTime();
    const formattedTime = this.formatTime(elapsedTime);
    const colors = ThemeManager.getThemeColors();
    ctx.save();
    ctx.fillStyle = colors.primary;
    ctx.font = gameConfig.ui.timerFont;
    ctx.textAlign = "right";
    ctx.fillText(formattedTime, ctx.canvas.width - 20, 60);
    ctx.restore();
  }

  public drawSoundIcon(ctx: CanvasRenderingContext2D): void {
    const colors = ThemeManager.getThemeColors();
    const soundIconRect = gameConfig.ui.soundIcon;

    ctx.save();
    ctx.fillStyle = colors.primary;
    ctx.font = "30px Arial";
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    const icon = this.soundManager.getMuted() ? "🔇" : "🔊";
    ctx.fillText(
      icon,
      soundIconRect.x,
      soundIconRect.y + soundIconRect.height / 2
    );
    ctx.restore();
  }

  public drawThemeIcon(ctx: CanvasRenderingContext2D): void {
    const colors = ThemeManager.getThemeColors();
    const themeIconRect = gameConfig.ui.themeIcon;
    ctx.save();
    ctx.fillStyle = colors.primary;
    ctx.font = "30px Arial";
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    const icon = ThemeManager.getCurrentTheme() === "dark" ? "🔆" : "🌙";
    ctx.fillText(
      icon,
      themeIconRect.x,
      themeIconRect.y + themeIconRect.height / 2
    );
    ctx.restore();
  }

  private formatTime(timeInSeconds: number): string {
    const minutes = Math.floor(timeInSeconds / 60)
      .toString()
      .padStart(2, "0");
    const seconds = Math.floor(timeInSeconds % 60)
      .toString()
      .padStart(2, "0");
    const milliseconds = Math.floor((timeInSeconds * 100) % 100)
      .toString()
      .padStart(2, "0");
    return `${minutes}:${seconds}:${milliseconds}`;
  }

  public drawFinalScore(ctx: CanvasRenderingContext2D): void {
    const score = this.scoreManager.calculateScore();
    const totalTime = this.scoreManager.getTotalTime();
    const formattedTotalTime = this.formatTime(totalTime);

    ctx.save();
    ctx.fillStyle = gameConfig.ui.finalScoreOverlayColor;
    ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);

    ctx.fillStyle = gameConfig.ui.finalScoreWinColor;
    ctx.font = gameConfig.ui.finalScoreWinFont;
    ctx.textAlign = "center";
    ctx.fillText("You Win!", ctx.canvas.width / 2, ctx.canvas.height / 2 - 100);

    const colors = ThemeManager.getThemeColors();
    ctx.fillStyle = colors.primary;
    ctx.font = gameConfig.ui.finalScoreDetailFont;
    ctx.fillText(
      `Total Time: ${formattedTotalTime}`,
      ctx.canvas.width / 2,
      ctx.canvas.height / 2
    );
    ctx.fillText(
      `Final Score: ${score}`,
      ctx.canvas.width / 2,
      ctx.canvas.height / 2 + 50
    );
    ctx.restore();
  }
  public drawGameOverUI(
    ctx: CanvasRenderingContext2D,
    fadeAlpha: number,
    canvas: HTMLCanvasElement
  ) {
    // Fade out the game world
    ctx.fillStyle = `rgba(0, 0, 0, ${fadeAlpha})`;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    this.drawText(
      ctx,
      "YOU DIED",
      canvas.width / 2,
      canvas.height / 2,
      gameConfig.ui.gameOverFont,
      `rgba(255, 0, 0, ${fadeAlpha})`
    );

    if (fadeAlpha >= 0.8) {
      const colors = ThemeManager.getThemeColors();
      this.drawText(
        ctx,
        "Click to restart",
        canvas.width / 2,
        canvas.height / 2 + 70,
        gameConfig.ui.restartFont,
        colors.primary
      );
    }
  }
  public drawGameCompleteUI(
    ctx: CanvasRenderingContext2D,
    fadeAlpha: number,
    canvas: HTMLCanvasElement
  ) {
    const colors = ThemeManager.getThemeColors();
    const score = this.scoreManager.calculateScore();
    const totalTime = this.scoreManager.getTotalTime();
    const formattedTotalTime = this.formatTime(totalTime);
    // Fade out the game world
    ctx.fillStyle = `rgba(0, 0, 0, ${fadeAlpha})`;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    this.drawText(
      ctx,
      "YOU WIN",
      canvas.width / 2,
      canvas.height / 2 - 100,
      gameConfig.ui.gameOverFont,
      `rgba(0, 255, 0, ${fadeAlpha})`
    );

    this.drawText(
      ctx,
      `Total Time: ${formattedTotalTime}`,
      canvas.width / 2,
      canvas.height / 2,
      gameConfig.ui.finalScoreDetailFont,
      `rgba(222, 222, 222, ${fadeAlpha})`
    );
    this.drawText(
      ctx,
      `Final Score: ${score}`,
      canvas.width / 2,
      canvas.height / 2 + 50,
      gameConfig.ui.finalScoreDetailFont,
      `rgba(222, 222, 222, ${fadeAlpha})`
    );

    if (fadeAlpha >= 0.8) {
      this.drawText(
        ctx,
        "Click to return to main menu",
        canvas.width / 2,
        canvas.height / 2 + 100,
        gameConfig.ui.restartFont,
        colors.primary
      );
    }
  }
  public drawReadyUI(ctx: CanvasRenderingContext2D, game: any) {
    const colors = ThemeManager.getThemeColors();
    // Draw left start area barrier
    ctx.beginPath();
    ctx.moveTo(100, 0);
    ctx.lineTo(100, game.canvas.height);
    ctx.lineWidth = 10;
    ctx.strokeStyle = colors.wall;
    ctx.stroke();
    ctx.closePath();

    this.drawText(
      ctx,
      gameConfig.ui.startMessage,
      game.canvas.width / 2,
      game.canvas.height - 200,
      gameConfig.ui.startFont,
      colors.primary
    );
  }
  private drawText(
    ctx: CanvasRenderingContext2D,
    text: string,
    x: number,
    y: number,
    font: string,
    color: string | CanvasGradient
  ) {
    ctx.fillStyle = color;
    ctx.font = font;
    ctx.textAlign = "center";
    ctx.fillText(text, x, y);
  }

  public drawLoadingScreen(ctx: CanvasRenderingContext2D): void {
    const colors = ThemeManager.getThemeColors();
    this.drawText(
      ctx,
      "Loading...",
      ctx.canvas.width / 2,
      ctx.canvas.height / 2,
      "50px Arial",
      colors.primary
    );
  }

  public drawMainMenu(
    ctx: CanvasRenderingContext2D,
    options: string[],
    selectedOption: number,
    animatedGradient?: CanvasGradient
  ): void {
    const colors = ThemeManager.getThemeColors();
    const currentTheme = ThemeManager.getCurrentTheme();
    ctx.save();
    ctx.shadowColor =
      currentTheme === "dark"
        ? "rgba(255, 255, 255, 0.5)"
        : "rgba(0, 0, 0, 0.5)";
    // ctx.shadowBlur = 8;
    ctx.shadowBlur = 6;
    // ctx.shadowOffsetX = 2;
    // ctx.shadowOffsetY = 2;
    this.drawText(
      ctx,
      "Circles",
      ctx.canvas.width / 2,
      ctx.canvas.height / 2 - 150,
      "100px Arial",
      animatedGradient || colors.primary
    );
    ctx.restore();

    options.forEach((option, index) => {
      const color = index === selectedOption ? colors.primary : colors.muted;
      this.drawText(
        ctx,
        option,
        ctx.canvas.width / 2,
        ctx.canvas.height / 2 - 50 + index * 50,
        "30px Arial",
        color
      );
    });
  }

  public drawPauseMenu(
    ctx: CanvasRenderingContext2D,
    options: string[],
    selectedOption: number
  ): void {
    const colors = ThemeManager.getThemeColors();
    ctx.save();
    ctx.fillStyle = colors.pause;
    ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    ctx.restore();

    this.drawText(
      ctx,
      "Paused",
      ctx.canvas.width / 2,
      ctx.canvas.height / 2 - 150,
      "80px Arial",
      colors.primary
    );

    options.forEach((option, index) => {
      const color = index === selectedOption ? colors.primary : colors.muted;
      this.drawText(
        ctx,
        option,
        ctx.canvas.width / 2,
        ctx.canvas.height / 2 - 50 + index * 50,
        "30px Arial",
        color
      );
    });
  }

  public drawLeaderboard(
    ctx: CanvasRenderingContext2D,
    leaderboard: { name: string; score: number }[]
  ): void {
    const colors = ThemeManager.getThemeColors();
    this.drawText(
      ctx,
      "Leaderboard",
      ctx.canvas.width / 2,
      ctx.canvas.height / 2 - 150,
      "50px Arial",
      colors.primary
    );

    leaderboard.forEach((entry, index) => {
      this.drawText(
        ctx,
        `${entry.name}: ${entry.score}`,
        ctx.canvas.width / 2,
        ctx.canvas.height / 2 - 50 + index * 50,
        "30px Arial",
        colors.primary
      );
    });

    this.drawText(
      ctx,
      "Press Enter to return",
      ctx.canvas.width / 2,
      ctx.canvas.height - 100,
      "20px Arial",
      colors.primary
    );
  }
}

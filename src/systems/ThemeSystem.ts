import { gameConfig } from "../config/game-config";

export type Theme = "light" | "dark";

export class ThemeSystem {
  private static instance: ThemeSystem;
  private currentTheme: Theme = gameConfig.theme.defaultTheme as Theme;
  private subscribers: ((theme: Theme) => void)[] = [];
  private canvas: HTMLCanvasElement | null = null;

  private constructor() {}

  public static getInstance(): ThemeSystem {
    if (!ThemeSystem.instance) {
      ThemeSystem.instance = new ThemeSystem();
    }
    return ThemeSystem.instance;
  }

  public setCanvas(canvas: HTMLCanvasElement): void {
    this.canvas = canvas;
    this.updateCanvasBackground();
  }

  private updateCanvasBackground(): void {
    if (this.canvas) {
      const themeColors = this.getThemeColors();
      this.canvas.style.background = themeColors.background;
    }
  }

  public toggleTheme(): void {
    this.currentTheme = this.currentTheme === "light" ? "dark" : "light";
    this.publish();
    this.updateCanvasBackground();
  }

  public getCurrentTheme(): Theme {
    return this.currentTheme;
  }

  public getThemeColors(): any {
    return gameConfig.theme[this.currentTheme];
  }

  public subscribe(callback: (theme: Theme) => void): void {
    this.subscribers.push(callback);
    callback(this.currentTheme); // Immediately notify the new subscriber
  }

  private publish(): void {
    for (const callback of this.subscribers) {
      callback(this.currentTheme);
    }
  }
}

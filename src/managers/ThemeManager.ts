import { gameConfig } from "../config/game-config";

type Theme = "light" | "dark";

class ThemeManager {
  private static instance: ThemeManager;
  private currentTheme: Theme;

  private constructor() {
    this.currentTheme = gameConfig.theme.defaultTheme as Theme;
  }

  public static getInstance(): ThemeManager {
    if (!ThemeManager.instance) {
      ThemeManager.instance = new ThemeManager();
    }
    return ThemeManager.instance;
  }

  public toggleTheme(): void {
    this.currentTheme = this.currentTheme === "light" ? "dark" : "light";
  }

  public getThemeColors() {
    return gameConfig.theme[this.currentTheme];
  }

  public getCurrentTheme(): Theme {
    return this.currentTheme;
  }
}

export default ThemeManager.getInstance();

import { gameConfig } from "../config/game-config";

export type Theme = "light" | "dark";

class ThemeManager {
  private static instance: ThemeManager;
  private currentTheme: Theme;
  private listeners: ((theme: Theme) => void)[] = [];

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
    this.notifyListeners();
  }

  public subscribe(listener: (theme: Theme) => void): void {
    this.listeners.push(listener);
  }

  public unsubscribe(listener: (theme: Theme) => void): void {
    this.listeners = this.listeners.filter((l) => l !== listener);
  }

  private notifyListeners(): void {
    this.listeners.forEach((listener) => listener(this.currentTheme));
  }

  public getThemeColors() {
    return gameConfig.theme[this.currentTheme];
  }

  public getCurrentTheme(): Theme {
    return this.currentTheme;
  }
}

export default ThemeManager.getInstance();

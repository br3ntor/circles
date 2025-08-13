import { gameConfig } from "../config/game-config";
import { ThemeChangedEvent } from "../events/ThemeEvents";
import { EventBus } from "../core/EventBus";

export type Theme = "light" | "dark";

export interface ThemeColors {
  background: string;
  player: string;
  wall: string;
  goal: string;
  primary: string;
  muted: string;
  shadow: string;
  pause: string;
  particle: {
    initialOpacity: number;
    collisionOpacity: number;
    fadeSpeed: number;
  };
}

export class ThemeSystem {
  private static instance: ThemeSystem;
  private currentTheme: Theme = gameConfig.theme.defaultTheme as Theme;
  private canvas: HTMLCanvasElement | null = null;
  private eventBus: EventBus | null = null;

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

  public setEventBus(eventBus: EventBus): void {
    this.eventBus = eventBus;
    this.eventBus.subscribe("toggleTheme", () => {
      this.toggleTheme();
    });
  }

  private updateCanvasBackground(): void {
    if (this.canvas) {
      const themeColors = this.getThemeColors();
      this.canvas.style.background = themeColors.background;
    }
  }

  public toggleTheme(): void {
    this.currentTheme = this.currentTheme === "light" ? "dark" : "light";
    this.updateCanvasBackground();
    if (this.eventBus) {
      this.eventBus.publish(
        "themeChanged",
        new ThemeChangedEvent(this.getThemeColors())
      );
    }
  }

  public getCurrentTheme(): Theme {
    return this.currentTheme;
  }

  public getThemeColors(): ThemeColors {
    return gameConfig.theme[this.currentTheme];
  }
}

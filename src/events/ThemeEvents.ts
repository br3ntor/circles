import { ThemeColors } from "../systems/ThemeManager";

export class ThemeChangedEvent {
  constructor(public theme: ThemeColors) {}
}

export class ToggleThemeEvent {}

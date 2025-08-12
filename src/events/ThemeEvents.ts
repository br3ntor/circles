import { ThemeColors } from "../systems/ThemeSystem";

export class ThemeChangedEvent {
  constructor(public theme: ThemeColors) {}
}

export class ToggleThemeEvent {}

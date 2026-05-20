import { ThemeColors } from "../managers/ThemeManager";

export class ThemeChangedEvent {
  constructor(public theme: ThemeColors) {}
}

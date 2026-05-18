export class LightingComponent {
  static get name() { return "LightingComponent"; }
  public isLit: boolean;
  public litDuration: number;
  public litTimer: number;
  public litOpacity: number;
  public initialOpacity: number;

  constructor(config: {
    litDuration?: number;
    litOpacity?: number;
    initialOpacity: number;
  }) {
    this.isLit = false;
    this.litDuration = config.litDuration ?? 1; // Default duration of 1 second
    this.litTimer = 0;
    this.litOpacity = config.litOpacity ?? 0.8;
    this.initialOpacity = config.initialOpacity;
  }
}

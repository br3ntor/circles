export class RenderComponent {
  static get name() { return "RenderComponent"; }
  public color: string;
  public radius: number;
  public opacity: number;
  public isVisible: boolean;
  public isLit: boolean;
  public fillOpacity: number | null;
  public initialOpacity: number;

  constructor(config: {
    color: string;
    radius: number;
    opacity?: number;
    isVisible?: boolean;
    isLit?: boolean;
    fillOpacity?: number | null;
  }) {
    this.color = config.color;
    this.radius = config.radius;
    this.opacity = config.opacity ?? 1;
    this.isVisible = config.isVisible ?? true;
    this.isLit = config.isLit ?? false;
    this.fillOpacity = config.fillOpacity ?? null;
    this.initialOpacity = this.opacity;
  }
}

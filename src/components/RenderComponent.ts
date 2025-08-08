export class RenderComponent {
  public initialOpacity: number;

  constructor(
    public color: string,
    public radius: number,
    public opacity: number = 1,
    public isVisible = true,
    public isLit = false
  ) {
    this.initialOpacity = opacity;
  }
}

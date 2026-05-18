export class TextComponent {
  static get name() { return "TextComponent"; }
  constructor(
    public text: string,
    public font: string,
    public color: string | CanvasGradient,
    public alignment: "left" | "center" | "right" = "center",
    public shadowColor?: string,
    public shadowBlur?: number,
    public shadowOffsetX?: number,
    public shadowOffsetY?: number
  ) {}
}

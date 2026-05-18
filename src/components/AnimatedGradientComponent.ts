import { ColorSchemeName } from "../config/color-schemes";

export class AnimatedGradientComponent {
  static get name() { return "AnimatedGradientComponent"; }
  public gradientAnimationTime = 0;
  public gradientSpeed = 0.05;
  public colorDensity = 4;
  public colorSchemeName: ColorSchemeName = "cosmic";
  public colors: string[] = [];

  constructor(
    colorSchemeName: ColorSchemeName = "cosmic",
    gradientSpeed = 0.05,
    colorDensity = 4
  ) {
    this.colorSchemeName = colorSchemeName;
    this.gradientSpeed = gradientSpeed;
    this.colorDensity = colorDensity;
  }
}

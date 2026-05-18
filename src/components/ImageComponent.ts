export class ImageComponent {
  static get name() { return "ImageComponent"; }
  public image: HTMLImageElement;
  public width: number;
  public height: number;
  public name?: string;
  public darkSrc?: string;
  public lightSrc?: string;

  constructor(
    image: HTMLImageElement,
    width: number,
    height: number,
    name?: string,
    darkSrc?: string,
    lightSrc?: string
  ) {
    this.image = image;
    this.width = width;
    this.height = height;
    this.name = name;
    this.darkSrc = darkSrc;
    this.lightSrc = lightSrc;
  }
}

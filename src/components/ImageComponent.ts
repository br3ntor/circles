export class ImageComponent {
  public image: HTMLImageElement = new Image();
  public isLoaded: boolean = false;

  constructor(
    public lightSrc: string,
    public darkSrc: string,
    public width: number,
    public height: number,
    public name?: string
  ) {
    this.image.onload = () => {
      this.isLoaded = true;
    };
  }
}

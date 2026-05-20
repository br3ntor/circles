const isDev = import.meta.env.DEV;

export class AssetManager {
  private images: Map<string, HTMLImageElement> = new Map();
  private sounds: Map<string, AudioBuffer> = new Map();
  private audioContext!: AudioContext;
  private baseAssetPath: string;

  constructor() {
    this.baseAssetPath = isDev
      ? "/circles"
      : "https://westcoastnoobs.com/assets";
  }

  public setAudioContext(audioContext: AudioContext): void {
    this.audioContext = audioContext;
  }

  private getFullPath(src: string): string {
    // If the source is already a full URL, return it as is.
    if (src.startsWith("http://") || src.startsWith("https://")) {
      return src;
    }
    // Otherwise, prepend the base asset path.
    return `${this.baseAssetPath}/${src}`;
  }

  async loadImage(name: string, src: string): Promise<HTMLImageElement> {
    return new Promise((resolve, reject) => {
      if (this.images.has(name)) {
        resolve(this.images.get(name)!);
        return;
      }
      const image = new Image();
      image.src = this.getFullPath(src);
      image.onload = () => {
        this.images.set(name, image);
        resolve(image);
      };
      image.onerror = (err) => {
        console.error(`Failed to load image: ${name} at ${src}`);
        reject(err);
      };
    });
  }

  getImage(name: string): HTMLImageElement | undefined {
    return this.images.get(name);
  }

  async loadSound(name: string, url: string): Promise<AudioBuffer> {
    return new Promise((resolve, reject) => {
      if (this.sounds.has(name)) {
        resolve(this.sounds.get(name)!);
        return;
      }
      fetch(this.getFullPath(url))
        .then((response) => response.arrayBuffer())
        .then((arrayBuffer) => this.audioContext.decodeAudioData(arrayBuffer))
        .then((audioBuffer) => {
          this.sounds.set(name, audioBuffer);
          resolve(audioBuffer);
        })
        .catch((err) => {
          console.error(`Failed to load sound: ${name} at ${url}`);
          reject(err);
        });
    });
  }

  getSound(name: string): AudioBuffer | undefined {
    return this.sounds.get(name);
  }
}

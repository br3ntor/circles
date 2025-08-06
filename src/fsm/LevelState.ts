import { Game } from "../game";
import { Particle } from "../game-objects/Particle";
import { State } from "./State";

export abstract class LevelState extends State {
  constructor(game: Game) {
    super(game);
  }

  public enter(): void {
    this.game.collisionManager.addEventListener(
      "collision-start",
      this.handleCollisionEvent
    );
  }

  public exit(): void {
    this.game.collisionManager.removeEventListener(
      "collision-start",
      this.handleCollisionEvent
    );
  }

  private handleCollisionEvent = (event: Event) => {
    this.onCollisionStart(event);
  };

  protected onCollisionStart(event: Event) {
    const customEvent = event as CustomEvent;
    const { object1, object2 } = customEvent.detail;

    if (object1 instanceof Particle && object2 instanceof Particle) {
      this.game.soundManager.playSound("particle-collision");
    }
  }

  public update(deltaTime: number, time: number): void {
    this.game.particleManager.update(deltaTime, time);
  }

  public draw(ctx: CanvasRenderingContext2D): void {
    this.game.particleManager.draw(ctx);
  }
}

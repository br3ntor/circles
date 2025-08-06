import { BehaviorManager } from "../managers/BehaviorManager.js";
import { distance } from "../lib/utils.js";
import { Player } from "./Player.js";
import { IGameObject } from "./types.js";
import { Vector2 } from "./Vector2.js";
import ThemeManager from "../managers/ThemeManager.js";

export class Goal implements IGameObject {
  id: string;
  static nextId = 0;
  position: Vector2;
  velocity: Vector2;
  x: number;
  y: number;
  radius: number;
  mass: number;
  fill: boolean;
  behaviorManager: BehaviorManager<Goal>;

  constructor(x: number, y: number, radius: number) {
    this.id = `goal-${Goal.nextId++}`;
    this.position = new Vector2(x, y);
    this.velocity = new Vector2(0, 0);
    this.x = x;
    this.y = y;
    this.radius = radius;
    this.mass = Infinity;
    this.fill = false;
    this.behaviorManager = new BehaviorManager<Goal>();
  }

  draw(ctx: CanvasRenderingContext2D) {
    const colors = ThemeManager.getThemeColors();
    ctx.save();
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(
      this.position.x,
      this.position.y,
      this.radius,
      0,
      Math.PI * 2,
      false
    );
    if (this.fill === true) {
      ctx.fillStyle = colors.goal;
      ctx.fill();
    } else {
      ctx.strokeStyle = colors.goal;
      ctx.stroke();
    }
    ctx.closePath();
    ctx.restore();
  }

  update(
    ctx: CanvasRenderingContext2D,
    player: Player,
    deltaTime: number,
    time: number
  ) {
    this.behaviorManager.update(this, deltaTime, time);
    // Collision detection for player entering goal
    this.draw(ctx);
    const dist = distance(this.position.x, this.position.y, player.x, player.y);
    if (dist < this.radius - player.radius) {
      this.fill = true;
      return true;
    }
    this.fill = false;
    return false;
  }
}

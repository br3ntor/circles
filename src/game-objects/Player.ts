import { Vector2 } from "./Vector2.js";
import ThemeManager, { Theme } from "../managers/ThemeManager.js";

import { IGameObject, Themeable } from "./types";

export class Player implements IGameObject, Themeable {
  id: string;
  static nextId = 0;
  position: Vector2;
  velocity: Vector2;
  speed: number;
  radius: number;
  mass: number;
  color: string;

  constructor(x: number, y: number, radius: number, color?: string) {
    this.id = `player-${Player.nextId++}`;
    this.position = new Vector2(x, y);
    this.velocity = new Vector2(0, 0);
    this.speed = 1;
    this.radius = radius;
    this.mass = 1;
    this.color = color ?? "#DEDEDE";
    this.updateTheme(ThemeManager.getCurrentTheme());
  }

  updateTheme(theme: Theme): void {
    const colors = ThemeManager.getThemeColors();
    this.color = colors.player;
  }

  get x() {
    return this.position.x;
  }

  get y() {
    return this.position.y;
  }

  draw(ctx: CanvasRenderingContext2D) {
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2, false);
    ctx.fillStyle = this.color;
    ctx.fill();
  }

  update(mouse: { x: number; y: number }, deltaTime: number) {
    const target = new Vector2(mouse.x, mouse.y);
    const direction = target.add(this.position.multiply(-1));

    // Skip movement if too close to target
    if (direction.magnitude() <= 2) {
      this.constrainToBounds();
      return;
    }

    const normalizedDirection = direction.normalize();
    this.velocity = normalizedDirection.multiply(this.speed * 100);

    this.position = this.position.add(this.velocity.multiply(deltaTime));
    this.constrainToBounds();
  }

  private constrainToBounds() {
    this.position.x = Math.max(
      this.radius + 1,
      Math.min(innerWidth - this.radius, this.x)
    );
    this.position.y = Math.max(
      this.radius + 1,
      Math.min(innerHeight - this.radius, this.y)
    );
  }
}

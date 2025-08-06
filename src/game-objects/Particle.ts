import { BehaviorManager } from "../managers/BehaviorManager.js";
import { Vector2 } from "./Vector2.js";
import { IGameObject, ParticleOptions, Themeable } from "./types.js";
import ThemeManager, { Theme } from "../managers/ThemeManager.js";
import { gameConfig } from "../config/game-config.js";

export class Particle implements IGameObject, Themeable {
  id: string;
  static nextId = 0;
  position: Vector2;
  velocity: Vector2;
  acceleration: Vector2;
  radius: number;
  color: string;
  behaviorManager: BehaviorManager<Particle>;
  angle: number;
  centerPoint?: Vector2;
  distance?: number;
  mass: number;
  opacity: number;
  age: number;
  shouldRemove: boolean;
  fillOpacity: number;
  initialFillOpacity: number;
  isLit: boolean;
  lifetime?: number;
  isFrozen: boolean;
  constructor(x: number, y: number, options: ParticleOptions = {}) {
    this.id = `particle-${Particle.nextId++}`;
    this.age = 0;
    this.position = new Vector2(x, y);
    this.velocity = new Vector2(options.vx ?? 0, options.vy ?? 0);
    this.acceleration = new Vector2(0, 0);
    this.radius = options.radius ?? 10;
    this.color = options.color ?? "white";
    this.behaviorManager = new BehaviorManager<Particle>();
    options.behaviors?.forEach((b) => this.behaviorManager.addBehavior(b));
    this.angle = Math.random() * 2 * Math.PI;
    this.centerPoint = options.centerPoint;
    this.mass = options.mass ?? 1;
    this.opacity = options.opacity ?? 1;
    this.shouldRemove = false;
    this.lifetime = options.lifetime;
    this.isFrozen = options.isFrozen ?? false;
    this.fillOpacity = 0;
    this.initialFillOpacity = 0;
    this.isLit = false;
    this.updateTheme(ThemeManager.getCurrentTheme());
  }

  updateTheme(theme: Theme): void {
    const particleConfig = gameConfig.theme[theme].particle;
    this.initialFillOpacity = particleConfig.initialOpacity;
    if (!this.isLit) {
      this.fillOpacity = this.initialFillOpacity;
    }
  }

  get x() {
    return this.position.x;
  }

  get y() {
    return this.position.y;
  }

  update(deltaTime: number, time: number): void {
    if (this.isFrozen) {
      return;
    }
    this.age += deltaTime;

    // Handle lifetime
    if (typeof this.lifetime === "number") {
      this.lifetime -= deltaTime;
      if (this.lifetime <= 0) {
        this.shouldRemove = true;
        return; // No further updates if the particle is to be removed
      }
    }

    // Apply acceleration before behaviors
    this.velocity = this.velocity.add(this.acceleration.multiply(deltaTime));
    this.acceleration = new Vector2(0, 0);

    this.behaviorManager.update(this, deltaTime, time);

    this.position = this.position.add(this.velocity.multiply(deltaTime));
  }

  draw(
    ctx: CanvasRenderingContext2D,
    positionOverride?: { x: number; y: number }
  ) {
    const x = positionOverride?.x ?? this.x;
    const y = positionOverride?.y ?? this.y;

    ctx.save();
    ctx.globalAlpha = this.opacity;

    ctx.beginPath();
    ctx.arc(x, y, this.radius, 0, Math.PI * 2, false);

    // Draw fill if it's visible
    if (this.fillOpacity > 0) {
      ctx.save();
      ctx.globalAlpha = this.fillOpacity;
      ctx.fillStyle = this.color;
      ctx.fill();
      ctx.restore();
    }

    // Always draw stroke
    ctx.lineWidth = 2;
    ctx.strokeStyle = this.color;
    ctx.stroke();

    ctx.closePath();
    ctx.restore();
  }

  isAlive(): boolean {
    return !this.shouldRemove;
  }
}

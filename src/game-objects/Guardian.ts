import { BehaviorManager } from "../managers/BehaviorManager.js";
import { GuardianOrbitBehavior } from "../particle-behaviors/GuardianOrbitBehavior.js";
import ThemeManager, { Theme } from "../managers/ThemeManager.js";
import { Goal } from "./Goal.js";
import { GuardianState, IGameObject, Themeable } from "./types.js";
import { Vector2 } from "./Vector2.js";

export class Guardian implements IGameObject, Themeable {
  id: string;
  static nextId = 0;
  position: Vector2;
  velocity: Vector2;
  radius: number;
  mass: number;
  radians: number;
  color: string;
  opacity: number;
  circlVelocity: number;
  distanceFromCenter: number;
  state: GuardianState;
  behaviorManager: BehaviorManager<Guardian>;
  centerPoint: Vector2;

  constructor(
    x: number,
    y: number,
    radius: number,
    goal: Goal,
    radians = 0,
    distanceFromCenter = 50 // Default to 40
  ) {
    this.id = `guardian-${Guardian.nextId++}`;
    this.position = new Vector2(x, y);
    this.velocity = new Vector2(0, 0);
    this.radius = radius;
    this.mass = Infinity;
    this.radians = radians;
    this.color = "hsl(56deg, 0%, 87%)";
    this.opacity = 0.2;
    this.circlVelocity = 0.2;
    this.distanceFromCenter = distanceFromCenter;
    this.state = "orbiting";
    this.behaviorManager = new BehaviorManager<Guardian>();
    this.behaviorManager.addBehavior(new GuardianOrbitBehavior());
    this.centerPoint = new Vector2(goal.x, goal.y);
    this.updateTheme(ThemeManager.getCurrentTheme());
  }

  updateTheme(theme: Theme): void {
    const colors = ThemeManager.getThemeColors();
    this.color = colors.wall;
  }

  draw(ctx: CanvasRenderingContext2D) {
    ctx.beginPath();
    ctx.arc(
      this.position.x,
      this.position.y,
      this.radius,
      0,
      Math.PI * 2,
      false
    );
    ctx.lineWidth = 2;
    ctx.fillStyle = this.color;

    ctx.save();
    ctx.globalAlpha = this.opacity;
    ctx.fill();
    ctx.restore();

    ctx.strokeStyle = this.color;
    ctx.stroke();
    ctx.closePath(); // Not sure if necessary
  }

  // update(ctx: CanvasRenderingContext2D, particles: Particle_2[], goal: Goal) {
  update(deltaTime: number, time: number) {
    this.behaviorManager.update(this, deltaTime, time);
  }
}

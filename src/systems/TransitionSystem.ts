import { gameConfig } from "../config/game-config";
import { EventBus } from "../core/EventBus";
import { SystemContext } from "../core/SystemContext";
import { Vector2 } from "../lib/Vector2";
import { ThemeSystem } from "./ThemeSystem";
import { System } from "./System";
import { EntityManager } from "../core/EntityManager";
import { AssetManager } from "../managers/AssetManager";

type TransitionDirection = "in" | "out";

export class TransitionSystem extends System {
  private isTransitioning = false;
  private transitionRadius = 0;
  private transitionDirection: TransitionDirection = "in";
  private transitionCenter = new Vector2(0, 0);
  private maxRadius: number;

  constructor(
    entityManager: EntityManager,
    eventBus: EventBus,
    canvas: HTMLCanvasElement,
    assetManager: AssetManager
  ) {
    super(entityManager, eventBus, canvas, assetManager);
    this.maxRadius = Math.max(this.canvas.width, this.canvas.height) * 1.5;
    this.eventBus.subscribe("start-transition-in", this.startIn.bind(this));
    this.eventBus.subscribe("start-transition-out", this.startOut.bind(this));
  }

  private startIn(data: { center: Vector2 }) {
    this.isTransitioning = true;
    this.transitionDirection = "in";
    this.transitionCenter = data.center;
    this.transitionRadius = this.maxRadius;
  }

  private startOut(data: { center: Vector2 }) {
    this.isTransitioning = true;
    this.transitionDirection = "out";
    this.transitionCenter = data.center;
    this.transitionRadius = 0;
  }

  public update(context: SystemContext): void {
    if (!this.isTransitioning) return;

    const { deltaTime } = context;
    const speed = gameConfig.transitions.speed;

    if (this.transitionDirection === "in") {
      this.transitionRadius -= speed * deltaTime;
      if (this.transitionRadius <= 0) {
        this.transitionRadius = 0;
        this.isTransitioning = false;
        this.eventBus.publish("transition-complete", { direction: "in" });
      }
    } else {
      // out
      this.transitionRadius += speed * deltaTime;
      if (this.transitionRadius >= this.maxRadius) {
        this.transitionRadius = this.maxRadius;
        this.isTransitioning = false;
        this.eventBus.publish("transition-complete", { direction: "out" });
      }
    }
  }

  public draw(context: SystemContext): void {
    if (this.isTransitioning) {
      const { ctx } = context;
      const colors = ThemeSystem.getInstance().getThemeColors();
      ctx.save();
      ctx.fillStyle = colors.primary;

      ctx.beginPath();
      ctx.rect(0, 0, this.canvas.width, this.canvas.height);
      ctx.arc(
        this.transitionCenter.x,
        this.transitionCenter.y,
        this.transitionRadius,
        0,
        Math.PI * 2,
        true
      );
      ctx.fill("evenodd");

      ctx.restore();
    }
  }
}

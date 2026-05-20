import { IGameContext } from "../core/GameContext";
import { gameConfig } from "../config/game-config";
import { SystemContext } from "../core/SystemContext";
import { TransitionComponent } from "../components/TransitionComponent";
import { System } from "./System";

export class TransitionSystem extends System {
  private boundStartIn = this.startIn.bind(this);
  private boundStartOut = this.startOut.bind(this);

  constructor(context: IGameContext) {
    super(context);
    this.eventBus.subscribe("start-transition-in", this.boundStartIn);
    this.eventBus.subscribe("start-transition-out", this.boundStartOut);
  }

  public dispose(): void {
    this.eventBus.unsubscribe("start-transition-in", this.boundStartIn);
    this.eventBus.unsubscribe("start-transition-out", this.boundStartOut);
  }

  private startIn(data: { center: { x: number; y: number } }) {
    const entities = this.entityManager.queryEntities([
      TransitionComponent.name,
    ]);
    for (const entity of entities) {
      const transition = this.entityManager.getComponent(
        entity,
        TransitionComponent.name
      ) as TransitionComponent;
      if (transition) {
        transition.isTransitioning = true;
        transition.direction = "in";
        transition.center.x = data.center.x;
        transition.center.y = data.center.y;
        transition.transitionRadius = transition.maxRadius;
      }
    }
  }

  private startOut(data: { center: { x: number; y: number } }) {
    const entities = this.entityManager.queryEntities([
      TransitionComponent.name,
    ]);
    for (const entity of entities) {
      const transition = this.entityManager.getComponent(
        entity,
        TransitionComponent.name
      ) as TransitionComponent;
      if (transition) {
        transition.isTransitioning = true;
        transition.direction = "out";
        transition.center.x = data.center.x;
        transition.center.y = data.center.y;
        transition.transitionRadius = 0;
      }
    }
  }

  public update(context: SystemContext): void {
    const { deltaTime } = context;
    const speed = gameConfig.transitions.speed;

    const entities = this.entityManager.queryEntities([
      TransitionComponent.name,
    ]);
    for (const entity of entities) {
      const transition = this.entityManager.getComponent(
        entity,
        TransitionComponent.name
      ) as TransitionComponent;
      if (!transition || !transition.isTransitioning) continue;

      if (transition.direction === "in") {
        transition.transitionRadius -= speed * deltaTime;
        if (transition.transitionRadius <= 0) {
          transition.transitionRadius = 0;
          transition.isTransitioning = false;
          this.eventBus.publish("transition-complete", { direction: "in" });
        }
      } else {
        transition.transitionRadius += speed * deltaTime;
        if (transition.transitionRadius >= transition.maxRadius) {
          transition.transitionRadius = transition.maxRadius;
          transition.isTransitioning = false;
          this.eventBus.publish("transition-complete", { direction: "out" });
        }
      }
    }
  }

  public draw(context: SystemContext): void {
    const { ctx } = context;
    const entities = this.entityManager.queryEntities([
      TransitionComponent.name,
    ]);
    for (const entity of entities) {
      const transition = this.entityManager.getComponent(
        entity,
        TransitionComponent.name
      ) as TransitionComponent;
      if (!transition || !transition.isTransitioning) continue;

      const colors = this.context.themeManager.getThemeColors();
      ctx.save();
      ctx.fillStyle = colors.primary;

      ctx.beginPath();
      ctx.rect(0, 0, this.canvas.width, this.canvas.height);
      ctx.arc(
        transition.center.x,
        transition.center.y,
        transition.transitionRadius,
        0,
        Math.PI * 2,
        true
      );
      ctx.fill("evenodd");

      ctx.restore();
    }
  }
}

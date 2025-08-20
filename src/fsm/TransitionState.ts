import { State } from "./State";
import { Game } from "../game";
import { Vector2 } from "../lib/Vector2";
import { PositionComponent } from "../components";
import { ChangeStateEvent } from "../events/GameEvents";

export class TransitionState extends State {
  private transitionPhase: "in" | "out" = "in";

  public enter(previousStateName?: string | null): void {
    super.enter(previousStateName);
    this.transitionPhase = "in";

    const goal = this.entityManager.queryEntities(["GoalComponent"])[0];
    if (goal !== undefined) {
      const goalPosition = this.entityManager.getComponent(
        goal,
        "PositionComponent"
      ) as PositionComponent;
      this.eventBus.publish("start-transition-in", {
        center: goalPosition.position,
      });
    }

    this.eventBus.subscribe(
      "transition-complete",
      this.handleTransitionComplete.bind(this)
    );
  }

  public update(deltaTime: number, time: number): void {}

  private handleTransitionComplete(event: { direction: "in" | "out" }) {
    if (event.direction === "in") {
      this.game.cleanup();
      this.game.nextLevel();
      this.eventBus.publish(
        "changeState",
        new ChangeStateEvent("readyToStart")
      );
    }
  }

  public exit(): void {
    super.exit();
    this.eventBus.unsubscribe(
      "transition-complete",
      this.handleTransitionComplete.bind(this)
    );
  }
}

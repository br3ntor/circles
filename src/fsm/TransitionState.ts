import { State } from "./State";
import { IGameContext } from "../core/GameContext";
import { Game } from "../game";
import { PositionComponent } from "../components";
import { ChangeStateEvent } from "../events/GameEvents";
import { GoalComponent } from "../components/GoalComponent";
import { PlayerTagComponent } from "../components/PlayerTagComponent";

export class TransitionState extends State {
  public transitionPhase: "in" | "out" = "in";
  private isTransitionFinished = false;
  private transitionCompleteHandler: (event: { direction: "in" | "out" }) => void;

  constructor(game: Game, context: IGameContext) {
    super(game, context);
    this.transitionCompleteHandler = this.handleTransitionComplete.bind(this);
  }

  // Starts transition with start-transition-in event
  // Listens for transition-complete event
  public enter(previousStateName?: string | null): void {
    super.enter(previousStateName);
    // this.game.freezeSimulation();
    this.transitionPhase = "in";
    this.isTransitionFinished = false;

    const goal = this.entityManager.queryEntities([GoalComponent.name])[0];
    if (goal !== undefined) {
      const goalPosition = this.entityManager.getComponent(
        goal,
        PositionComponent.name
      ) as PositionComponent;
      this.eventBus.publish("start-transition-in", {
        center: goalPosition.position,
      });
    }

    this.eventBus.subscribe(
      "transition-complete",
      this.transitionCompleteHandler
    );
  }

  public update(deltaTime: number, time: number): void {
    if (this.transitionPhase === "in" && this.isTransitionFinished) {
      // --- The "in" phase is over, now we start the "out" phase ---
      this.transitionPhase = "out";
      this.isTransitionFinished = false;

      // 1. Load the new level data (player position, etc.)
      this.context.levelSetupSystem.cleanupAll();
      this.context.levelSetupSystem.currentLevel++;
      this.context.levelSetupSystem.loadLevel(
        this.context.levelSetupSystem.currentLevel
      );

      this.game.freezeSimulation();

      // Freeze all entities with a velocity
      // const entitiesToFreeze = this.entityManager.queryEntities([
      //   VelocityComponent.name,
      // ]);

      // for (const entity of entitiesToFreeze) {
      //   this.entityManager.addComponent(entity, new FrozenComponent());
      // }

      // 3. Start the "out" transition, centered on the new player position
      const player = this.entityManager.queryEntities([
        PlayerTagComponent.name,
      ])[0];

      if (player !== undefined) {
        const playerPosition = this.entityManager.getComponent(
          player,
          PositionComponent.name
        ) as PositionComponent;

        this.eventBus.publish("start-transition-out", {
          center: playerPosition.position,
        });
      }
    } else if (this.transitionPhase === "out" && this.isTransitionFinished) {
      // The "out" phase is over, the level is visible, start playing
      this.eventBus.publish(
        "changeState",
        new ChangeStateEvent("readyToStart")
      );
    }
  }

  private handleTransitionComplete(event: { direction: "in" | "out" }) {
    if (event.direction === this.transitionPhase) {
      this.isTransitionFinished = true;
      if (event.direction === "in") {
      }
      if (event.direction === "out") {
      }
    }
  }

  public exit(): void {
    super.exit();
    this.eventBus.unsubscribe(
      "transition-complete",
      this.transitionCompleteHandler
    );
  }
}

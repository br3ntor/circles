import { State } from "./State";
import { IGameContext } from "../core/GameContext";
import { Game } from "../game";
import { PositionComponent } from "../components";
import { ChangeStateEvent } from "../events/GameEvents";
import { FrozenComponent } from "../components/FrozenComponent";
import { GoalComponent } from "../components/GoalComponent";
import { PlayerTagComponent } from "../components/PlayerTagComponent";

export class TransitionState extends State {
  public transitionPhase: "in" | "out" = "in";
  private isTransitionFinished = false;

  constructor(game: Game, context: IGameContext) {
    super(game, context);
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
    console.log("Transition start in...");

    this.eventBus.subscribe(
      "transition-complete",
      this.handleTransitionComplete.bind(this)
    );
  }

  public update(deltaTime: number, time: number): void {
    if (this.transitionPhase === "in" && this.isTransitionFinished) {
      console.log("Transition in finished.");
      // --- The "in" phase is over, now we start the "out" phase ---
      this.transitionPhase = "out";
      this.isTransitionFinished = false;

      // 1. Load the new level data (player position, etc.)
      this.game.cleanup();
      this.game.getLevelManager().nextLevel();
      this.game.getLevelManager().loadLevelSetup();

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

      console.log("Transition start out...");
    } else if (this.transitionPhase === "out" && this.isTransitionFinished) {
      console.log("Transition out finished.");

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

  public draw(ctx: CanvasRenderingContext2D): void {
    // During both "in" and "out" transitions, we want to see the game objects.
    // The game state (player/guardian positions) is updated between the "in" and "out" phases.

    // This is a simplified version of the old draw logic. We might need to adjust this.
    // This is a bit of a hack. We should probably have a better way to get the render systems.
    const renderSystem = this.game["systemManager"]?.renderSystems.find(
      (s) => s.constructor.name === "RenderSystem"
    );
    const uiRenderSystem = this.game["systemManager"]?.renderSystems.find(
      (s) => s.constructor.name === "UIRenderSystem"
    );

    if (renderSystem) {
      renderSystem.draw({ ctx, deltaTime: 0, unscaledDeltaTime: 0 });
    }

    if (this.transitionPhase === "out" && uiRenderSystem) {
      // The "Ready?" UI only appears for the new level.
      uiRenderSystem.draw({ ctx, deltaTime: 0, unscaledDeltaTime: 0 });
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

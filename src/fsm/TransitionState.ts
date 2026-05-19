import { State } from "./State";
import { IGameContext } from "../core/GameContext";
import { Game } from "../game";
import { PositionComponent } from "../components";
import { ChangeStateEvent } from "../events/GameEvents";
import { GoalComponent } from "../components/GoalComponent";
import { PlayerTagComponent } from "../components/PlayerTagComponent";
import { TransitionComponent } from "../components/TransitionComponent";
import { Entity } from "../managers/EntityManager";

export class TransitionState extends State {
  public transitionPhase: "in" | "out" = "in";
  private isTransitionFinished = false;
  private transitionCompleteHandler: (event: { direction: "in" | "out" }) => void;
  private transitionEntity: Entity | null = null;

  constructor(game: Game, context: IGameContext) {
    super(game, context);
    this.transitionCompleteHandler = this.handleTransitionComplete.bind(this);
  }

  // Starts transition with start-transition-in event
  // Listens for transition-complete event
  public enter(previousStateName?: string | null): void {
    super.enter(previousStateName);
    this.transitionPhase = "in";
    this.isTransitionFinished = false;

    // Create transition entity with TransitionComponent
    this.transitionEntity = this.entityManager.createEntity();
    this.entityManager.addComponent(
      this.transitionEntity,
      new TransitionComponent(this.context.canvas.width, this.context.canvas.height)
    );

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
      this.context.levelManager.cleanupAll();
      this.context.levelManager.currentLevel++;
      this.context.levelManager.loadLevel(
        this.context.levelManager.currentLevel
      );

      this.game.freezeSimulation();

      // 2. Recreate transition entity (cleanupAll destroyed it)
      this.transitionEntity = this.entityManager.createEntity();
      this.entityManager.addComponent(
        this.transitionEntity,
        new TransitionComponent(this.context.canvas.width, this.context.canvas.height)
      );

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
    if (this.transitionEntity) {
      this.entityManager.destroyEntity(this.transitionEntity);
      this.transitionEntity = null;
    }
  }
}

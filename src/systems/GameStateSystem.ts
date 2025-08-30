import { EntityManager } from "../managers/EntityManager";
import { EventBus } from "../core/EventBus";
import { StateMachine } from "../fsm/StateMachine";
import { State } from "../fsm/State";
import { ChangeStateEvent } from "../events/GameEvents";
import { VisibilityChangeEvent } from "../events/InputEvents";
import { MainMenuState } from "../fsm/MainMenuState";
import { PlayingState } from "../fsm/PlayingState";
import { PausedState } from "../fsm/PausedState";
import { GameOverState } from "../fsm/GameOverState";
import { GameCompleteState } from "../fsm/GameCompleteState";
import { LeaderboardState } from "../fsm/LeaderboardState";
import { LevelCompleteState } from "../fsm/LevelCompleteState";
import { LoadingState } from "../fsm/LoadingState";
import { ReadyToStartState } from "../fsm/ReadyToStartState";
import { TransitionState } from "../fsm/TransitionState";
import { Game } from "../game";
import { IGameContext } from "../core/GameContext";

export class GameStateSystem {
  private stateMachine = new StateMachine();
  private states: { [key: string]: State } = {};
  private game: Game;
  private context!: IGameContext;
  public entityManager: EntityManager;

  constructor(
    private eventBus: EventBus,
    game: Game,
    entityManager: EntityManager
  ) {
    this.game = game;
    this.entityManager = entityManager;

    this.eventBus.subscribe("changeState", (event: ChangeStateEvent) => {
      this.onChangeState(event);
    });
  }

  public initializeStates(game: Game, context: IGameContext) {
    this.context = context;
    this.states = {
      mainMenu: new MainMenuState(game, context),
      playing: new PlayingState(game, context),
      gameComplete: new GameCompleteState(game, context),
      leaderboard: new LeaderboardState(game, context),
      levelComplete: new LevelCompleteState(game, context),
      loading: new LoadingState(game, context),
      readyToStart: new ReadyToStartState(game, context),
      transition: new TransitionState(game, context),
    };

    this.eventBus.subscribe(
      "visibilityChange",
      (event: VisibilityChangeEvent) => {
        this.onVisibilityChange(event);
      }
    );

    this.eventBus.subscribe("level-complete", () => {
      this.eventBus.publish(
        "changeState",
        new ChangeStateEvent("levelComplete")
      );
    });
  }

  private onVisibilityChange(event: VisibilityChangeEvent): void {
    const currentState = this.stateMachine.currentState;
    const isVisible = event.isVisible;

    if (
      currentState instanceof MainMenuState ||
      currentState instanceof PlayingState
    ) {
      if (isVisible) {
        this.game.unfreezeSimulation(true);
      } else {
        this.game.freezeSimulation(true);
      }
    } else if (currentState instanceof ReadyToStartState) {
      if (isVisible) {
        this.context.audioSystem.resume();
      } else {
        this.context.audioSystem.suspend();
      }
    }
  }

  public update(deltaTime: number, time: number): void {
    this.stateMachine.update(deltaTime, time);
  }

  private onChangeState(event: ChangeStateEvent): void {
    let newState: State | undefined;

    if (
      event.newState === "paused" &&
      event.params &&
      "previousState" in (event.params as object)
    ) {
      newState = new PausedState(
        this.game,
        this.context,
        (event.params as { previousState: State }).previousState
      );
    } else if (
      event.newState === "gameOver" &&
      event.params &&
      "collidedEntity" in (event.params as object)
    ) {
      newState = new GameOverState(
        this.game,
        this.context,
        (event.params as { collidedEntity: number }).collidedEntity
      );
    } else if (
      event.newState === "readyToStart" &&
      event.params &&
      "levelAlreadyLoaded" in (event.params as object)
    ) {
      newState = new ReadyToStartState(
        this.game,
        this.context
        // (event.params as { levelAlreadyLoaded: boolean }).levelAlreadyLoaded
      );
    } else {
      newState = this.states[event.newState];
    }

    if (newState) {
      this.stateMachine.transitionTo(newState, event.newState);
    }
  }

  public get currentState(): State | null {
    return this.stateMachine.currentState;
  }
}

import { EntityManager } from "./EntityManager";
import { EventBus } from "./EventBus";
import { StateMachine } from "../fsm/StateMachine";
import { State } from "../fsm/State";
import { ChangeStateEvent } from "../events/GameEvents";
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
import { Vector2 } from "../lib/Vector2";
import { Entity } from "./EntityManager";

export class GameStateSystem {
  private stateMachine = new StateMachine();
  private states: { [key: string]: State } = {};
  private game: Game;
  private entityManager: EntityManager;

  constructor(
    private eventBus: EventBus,
    game: Game,
    entityManager: EntityManager
  ) {
    this.game = game;
    this.entityManager = entityManager;
    this.states = {
      mainMenu: new MainMenuState(game, this.eventBus),
      playing: new PlayingState(game, this.eventBus, this.entityManager),
      gameComplete: new GameCompleteState(game, this.eventBus),
      leaderboard: new LeaderboardState(game, this.eventBus),
      levelComplete: new LevelCompleteState(game, this.eventBus),
      loading: new LoadingState(game, this.eventBus),
      readyToStart: new ReadyToStartState(game, this.eventBus),
      transition: new TransitionState(game, this.eventBus),
    };

    this.eventBus.subscribe("changeState", (event: ChangeStateEvent) => {
      this.onChangeState(event);
    });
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
        this.eventBus,
        (event.params as { previousState: State }).previousState
      );
    } else if (
      event.newState === "gameOver" &&
      event.params &&
      "collidedObject" in (event.params as object) &&
      "collisionPosition" in (event.params as object)
    ) {
      const params = event.params as {
        collidedObject: Entity;
        collisionPosition: Vector2;
      };
      newState = new GameOverState(
        this.game,
        this.eventBus,
        params.collidedObject,
        params.collisionPosition
      );
    } else {
      newState = this.states[event.newState];
    }

    if (newState) {
      this.stateMachine.transitionTo(newState);
    }
  }

  public get currentState(): State | null {
    return this.stateMachine.currentState;
  }
}

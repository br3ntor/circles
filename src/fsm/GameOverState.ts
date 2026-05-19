import { State } from "./State";
import { Game } from "../game";
import { IGameContext } from "../core/GameContext";
import { ChangeStateEvent } from "../events/GameEvents";
import { KeyDownEvent, ClickEvent } from "../events/InputEvents";
import { Entity } from "../managers/EntityManager";

export class GameOverState extends State {
  private collidedEntity: Entity | null = null;

  constructor(game: Game, context: IGameContext, collidedEntity: Entity) {
    super(game, context);
    this.collidedEntity = collidedEntity;
  }

  public enter(previousStateName?: string | null): void {
    super.enter(previousStateName);
    this.eventBus.subscribe("keyDown", this.handleKeyDown);
    this.eventBus.subscribe("click", this.handleClick);

    this.game.freezeSimulation();

    this.context.gameOverSystem.show(this.collidedEntity);
  }

  public exit(): void {
    super.exit();
    this.eventBus.unsubscribe("keyDown", this.handleKeyDown);
    this.eventBus.unsubscribe("click", this.handleClick);
    this.context.gameOverSystem.hide();
  }

  public update(deltaTime: number, time: number): void {
    this.context.gameOverSystem.update(deltaTime);
  }

  private handleKeyDown = (event: KeyDownEvent) => {
    this.restartGame();
  };

  private handleClick = (event: ClickEvent) => {
    this.restartGame();
  };

  private restartGame(): void {
    if (this.context.gameOverSystem.getCanRestart()) {
      this.game.cleanup();
      this.eventBus.publish("changeState", new ChangeStateEvent("mainMenu"));
    }
  }
}

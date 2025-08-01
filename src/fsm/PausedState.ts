import { Game } from "../game";
import { MainMenuState } from "./MainMenuState";
import { PlayingState } from "./PlayingState";
import { State } from "./State";

export class PausedState extends State {
  private options = ["Resume", "Quit"];
  private selectedOption = 0;
  private previousState: State | null = null;

  constructor(game: Game, previousState: State) {
    super(game);
    this.previousState = previousState;
  }

  enter(): void {
    //
  }

  draw(ctx: CanvasRenderingContext2D): void {
    if (this.previousState && "draw" in this.previousState) {
      (this.previousState as any).draw(ctx);
    }

    this.game.uiManager.drawPauseMenu(ctx, this.options, this.selectedOption);
  }

  exit(): void {
    //
  }

  update(deltaTime: number, time: number): void {
    // We don't want to update the game while paused
  }

  handleInput(event: KeyboardEvent | MouseEvent) {
    if (event instanceof KeyboardEvent) {
      if (event.key === "ArrowUp") {
        this.selectedOption =
          (this.selectedOption - 1 + this.options.length) % this.options.length;
      } else if (event.key === "ArrowDown") {
        this.selectedOption = (this.selectedOption + 1) % this.options.length;
      } else if (event.key === "Enter" || event.key === " ") {
        this.selectOption();
      }
    }
  }

  public selectOption() {
    const option = this.options[this.selectedOption];
    if (option === "Resume") {
      if (this.previousState) {
        this.game.stateMachine.transitionTo(this.previousState);
      } else {
        this.game.stateMachine.transitionTo(new PlayingState(this.game));
      }
    } else if (option === "Quit") {
      this.game.stateMachine.transitionTo(new MainMenuState(this.game));
    }
  }
}

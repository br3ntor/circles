import { Game } from "../game";
import { MainMenuState } from "./MainMenuState";
import { State } from "./State";

export class PausedState extends State {
  private options = ["Resume", "Quit"];
  private _selectedOption = 0;
  public previousState: State | null = null;

  constructor(game: Game, previousState: State) {
    super(game);
    this.previousState = previousState;
  }

  private get selectedOption(): number {
    return this._selectedOption;
  }

  private set selectedOption(value: number) {
    if (this._selectedOption === value) return;
    this._selectedOption = value;
    this.game.soundManager.playSound("menu-select");
  }

  enter(): void {
    this.game.soundManager.playSound("menu-select");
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
        this.game.soundManager.playSound("menu-select");
        this.selectOption();
      } else if (event.key === "Escape") {
        this.game.soundManager.playSound("menu-select");
        this.game.resume();
      }
    }
  }

  public selectOption() {
    const option = this.options[this.selectedOption];
    if (option === "Resume") {
      this.game.resume();
    } else if (option === "Quit") {
      this.game.soundManager.playSound("menu-select");
      this.game.stateMachine.transitionTo(new MainMenuState(this.game));
    }
  }
}

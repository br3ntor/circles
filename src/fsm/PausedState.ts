import { State } from "./State";
import { Game } from "../game";
import { EventBus } from "../systems/EventBus";
import { ChangeStateEvent } from "../events/GameEvents";
import { KeyDownEvent } from "../events/InputEvents";

export class PausedState extends State {
  private options = ["Resume", "Quit"];
  private _selectedOption = 0;
  public previousState: State | null = null;

  constructor(game: Game, private eventBus: EventBus, previousState: State) {
    super(game);
    this.previousState = previousState;
  }

  private get selectedOption(): number {
    return this._selectedOption;
  }

  private set selectedOption(value: number) {
    if (this._selectedOption === value) return;
    this._selectedOption = value;
    this.eventBus.publish("playSound", { name: "menu-select" });
  }

  public enter(): void {
    this.eventBus.publish("playSound", { name: "menu-select" });
    this.eventBus.subscribe("keyDown", this.handleKeyDown);
  }

  public exit(): void {
    this.eventBus.unsubscribe("keyDown", this.handleKeyDown);
  }

  public update(deltaTime: number, time: number): void {
    //
  }

  private handleKeyDown = (event: KeyDownEvent) => {
    if (event.key === "ArrowUp") {
      this.selectedOption =
        (this.selectedOption - 1 + this.options.length) % this.options.length;
    } else if (event.key === "ArrowDown") {
      this.selectedOption = (this.selectedOption + 1) % this.options.length;
    } else if (event.key === "Enter" || event.key === " ") {
      this.eventBus.publish("playSound", { name: "menu-select" });
      this.selectOption();
    } else if (event.key === "Escape") {
      this.eventBus.publish("playSound", { name: "menu-select" });
      this.resumeGame();
    }
  };

  private selectOption() {
    const option = this.options[this.selectedOption];
    if (option === "Resume") {
      this.resumeGame();
    } else if (option === "Quit") {
      this.eventBus.publish("playSound", { name: "menu-select" });
      this.eventBus.publish("changeState", new ChangeStateEvent("mainMenu"));
    }
  }

  private resumeGame() {
    if (this.previousState) {
      this.eventBus.publish(
        "changeState",
        new ChangeStateEvent(this.previousState.constructor.name)
      );
    }
  }
}

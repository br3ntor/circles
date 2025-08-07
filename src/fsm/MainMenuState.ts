import { Game } from "../game";
import { State } from "./State";
import { EventBus } from "../systems/EventBus";
import { ChangeStateEvent } from "../events/GameEvents";
import { PlayMusicEvent } from "../events/AudioEvents";
import { KeyDownEvent } from "../events/InputEvents";

export class MainMenuState extends State {
  private options = ["Start Game", "Leaderboards"];
  private _selectedOption = 0;

  constructor(game: Game, private eventBus: EventBus) {
    super(game);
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
    this.eventBus.publish("playMusic", new PlayMusicEvent("level1"));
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
    }
  };

  private selectOption() {
    const option = this.options[this.selectedOption];
    if (option === "Start Game") {
      this.eventBus.publish(
        "changeState",
        new ChangeStateEvent("readyToStart")
      );
    } else if (option === "Leaderboards") {
      this.eventBus.publish("changeState", new ChangeStateEvent("leaderboard"));
    }
  }
}

import { State } from "./State";
import { Game } from "../game";
import { IGameContext } from "../core/GameContext";
import { ChangeStateEvent } from "../events/GameEvents";
import { KeyDownEvent } from "../events/InputEvents";
import { Entity } from "../managers/EntityManager";
import { PositionComponent } from "../components";
import { TextComponent } from "../components/TextComponent";
import { UIComponent } from "../components/UIComponent";
import { Vector2 } from "../lib/Vector2";
import { gameConfig } from "../config/game-config";
import { ClickableComponent } from "../components/ClickableComponent";
import { BoundingBoxComponent } from "../components/BoundingBoxComponent";

export class PausedState extends State {
  private options = ["Resume", "Quit"];
  private _selectedOption = 0;
  public previousState: State | null = null;
  private pausedUiEntities: Entity[] = [];

  constructor(game: Game, context: IGameContext, previousState: State) {
    super(game, context);
    this.previousState = previousState;
  }

  private get selectedOption(): number {
    return this._selectedOption;
  }

  private set selectedOption(value: number) {
    if (this._selectedOption === value) return;

    // Deselect old option
    const oldOptionEntity = this.pausedUiEntities[this._selectedOption + 1];
    if (oldOptionEntity) {
      const textComponent = this.entityManager.getComponent<TextComponent>(
        oldOptionEntity,
        "TextComponent"
      );
      if (textComponent) {
        textComponent.color = "#FFFFFF";
      }
    }

    this._selectedOption = value;

    const newOptionEntity = this.pausedUiEntities[this._selectedOption + 1];
    if (newOptionEntity) {
      const textComponent = this.entityManager.getComponent<TextComponent>(
        newOptionEntity,
        "TextComponent"
      );
      if (textComponent) {
        textComponent.color = "#FFD700";
      }
    }

    this.eventBus.publish("playSound", { name: "menu-select" });
  }

  public enter(previousStateName?: string | null): void {
    super.enter(previousStateName);
    this.eventBus.publish("playSound", { name: "menu-select" });
    this.eventBus.subscribe("keyDown", this.handleKeyDown);

    const canvas = this.context.canvas;

    // Paused Text
    const pausedText = this.entityManager.createEntity();
    this.entityManager.addComponent(
      pausedText,
      new PositionComponent(
        new Vector2(canvas.width / 2, canvas.height / 2 - 150)
      )
    );
    this.entityManager.addComponent(
      pausedText,
      new TextComponent("Paused", "80px Arial", "#FFFFFF")
    );
    this.pausedUiEntities.push(pausedText);

    // Menu Options
    this.options.forEach((option, index) => {
      const entity = this.entityManager.createEntity();
      this.entityManager.addComponent(
        entity,
        new PositionComponent(
          new Vector2(canvas.width / 2, canvas.height / 2 - 50 + index * 50)
        )
      );
      const textComponent = new TextComponent(option, "30px Arial", "#FFFFFF");
      this.entityManager.addComponent(entity, textComponent);
      this.entityManager.addComponent(entity, new UIComponent());
      this.entityManager.addComponent(
        entity,
        new BoundingBoxComponent(200, 30)
      );
      this.entityManager.addComponent(
        entity,
        new ClickableComponent(() => this.selectOption(option))
      );

      if (index === this.selectedOption) {
        textComponent.color = "#FFD700";
      }
      this.pausedUiEntities.push(entity);
    });
  }

  public exit(): void {
    super.exit();
    this.eventBus.unsubscribe("keyDown", this.handleKeyDown);
    this.pausedUiEntities.forEach((entity) => {
      this.entityManager.destroyEntity(entity);
    });
    this.pausedUiEntities = [];
  }

  public update(deltaTime: number, time: number): void {
    const canvas = this.context.canvas;
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = gameConfig.theme.dark.pause; // This should come from a theme manager later
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Update text colors based on selection
    // This logic is now handled in the selectedOption setter
  }

  private handleKeyDown = (event: KeyDownEvent) => {
    if (event.key === "ArrowUp") {
      this.selectedOption =
        (this.selectedOption - 1 + this.options.length) % this.options.length;
    } else if (event.key === "ArrowDown") {
      this.selectedOption = (this.selectedOption + 1) % this.options.length;
    } else if (event.key === "Enter" || event.key === " ") {
      this.eventBus.publish("playSound", { name: "menu-select" });
      this.selectOption(this.options[this.selectedOption]);
    } else if (event.key === "Escape") {
      this.eventBus.publish("playSound", { name: "menu-select" });
      this.resumeGame();
    }
  };

  private selectOption(option: string) {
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

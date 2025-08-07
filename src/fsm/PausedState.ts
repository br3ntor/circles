import { State } from "./State";
import { Game } from "../game";
import { EventBus } from "../systems/EventBus";
import { ChangeStateEvent } from "../events/GameEvents";
import { KeyDownEvent } from "../events/InputEvents";
import { EntityManager, Entity } from "../systems/EntityManager";
import { PositionComponent } from "../components/PositionComponent";
import { TextComponent } from "../components/TextComponent";
import { UIComponent } from "../components/UIComponent";
import { Vector2 } from "../lib/Vector2";
import { gameConfig } from "../config/game-config";

export class PausedState extends State {
  private options = ["Resume", "Quit"];
  private _selectedOption = 0;
  public previousState: State | null = null;
  private uiEntities: Entity[] = [];

  constructor(
    game: Game,
    private eventBus: EventBus,
    private entityManager: EntityManager,
    previousState: State
  ) {
    super(game);
    this.previousState = previousState;
  }

  private get selectedOption(): number {
    return this._selectedOption;
  }

  private set selectedOption(value: number) {
    if (this._selectedOption === value) return;

    // Deselect old option
    const oldOptionEntity = this.uiEntities[this._selectedOption + 1]; // +1 to skip title
    const oldUiComponent = this.entityManager.getComponent<UIComponent>(
      oldOptionEntity,
      "UIComponent"
    );
    if (oldUiComponent) {
      oldUiComponent.isSelected = false;
    }

    this._selectedOption = value;

    // Select new option
    const newOptionEntity = this.uiEntities[this._selectedOption + 1]; // +1 to skip title
    const newUiComponent = this.entityManager.getComponent<UIComponent>(
      newOptionEntity,
      "UIComponent"
    );
    if (newUiComponent) {
      newUiComponent.isSelected = true;
    }

    this.eventBus.publish("playSound", { name: "menu-select" });
  }

  public enter(): void {
    this.eventBus.publish("playSound", { name: "menu-select" });
    this.eventBus.subscribe("keyDown", this.handleKeyDown);

    const canvas = this.game.getCanvas();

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
    this.uiEntities.push(pausedText);

    // Menu Options
    this.options.forEach((option, index) => {
      const entity = this.entityManager.createEntity();
      this.entityManager.addComponent(
        entity,
        new PositionComponent(
          new Vector2(canvas.width / 2, canvas.height / 2 - 50 + index * 50)
        )
      );
      this.entityManager.addComponent(
        entity,
        new TextComponent(option, "30px Arial", "#FFFFFF")
      );
      const uiComponent = new UIComponent(() => this.selectOption(option));
      if (index === this.selectedOption) {
        uiComponent.isSelected = true;
      }
      this.entityManager.addComponent(entity, uiComponent);
      this.uiEntities.push(entity);
    });
  }

  public exit(): void {
    this.eventBus.unsubscribe("keyDown", this.handleKeyDown);
    this.uiEntities.forEach((entity) => {
      this.entityManager.destroyEntity(entity);
    });
    this.uiEntities = [];
  }

  public update(deltaTime: number, time: number): void {
    const canvas = this.game.getCanvas();
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = gameConfig.theme.dark.pause; // This should come from a theme manager later
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Update text colors based on selection
    this.uiEntities.forEach((entity) => {
      const uiComponent = this.entityManager.getComponent<UIComponent>(
        entity,
        "UIComponent"
      );
      const textComponent = this.entityManager.getComponent<TextComponent>(
        entity,
        "TextComponent"
      );
      if (uiComponent && textComponent && entity !== this.uiEntities[0]) {
        textComponent.color = uiComponent.isSelected ? "#FFD700" : "#FFFFFF";
      }
    });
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

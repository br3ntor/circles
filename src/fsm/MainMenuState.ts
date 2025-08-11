import { Game } from "../game";
import { State } from "./State";
import { ChangeStateEvent } from "../events/GameEvents";
import { PlayMusicEvent } from "../events/AudioEvents";
import { KeyDownEvent } from "../events/InputEvents";
import { ThemeChangedEvent } from "../events/ThemeEvents";
import { ThemeSystem } from "../systems/ThemeSystem";
import { Entity } from "../systems/EntityManager";
import { PositionComponent } from "../components/PositionComponent";
import { TextComponent } from "../components/TextComponent";
import { UIComponent } from "../components/UIComponent";
import { Vector2 } from "../lib/Vector2";
import { AnimatedGradientComponent } from "../components/AnimatedGradientComponent";
import { levels } from "../config/ecs/level-configs";
import { EntityConfig } from "../entity-factories/types";
import { createEntityFromConfig } from "../entity-factories/createEntity";

export class MainMenuState extends State {
  private options = ["Start Game", "Leaderboards"];
  private menuUiEntities: Entity[] = [];
  private backgroundEntities: Entity[] = [];
  private _selectedOption = 0;
  private titleEntity!: Entity;

  constructor(game: Game) {
    super(game);
  }

  private get selectedOption(): number {
    return this._selectedOption;
  }

  private set selectedOption(value: number) {
    if (this._selectedOption === value) return;

    // Deselect old option
    const oldOptionEntity = this.menuUiEntities[this._selectedOption + 1]; // +1 to skip title
    const oldUiComponent = this.entityManager.getComponent<UIComponent>(
      oldOptionEntity,
      "UIComponent"
    );
    if (oldUiComponent) {
      oldUiComponent.isSelected = false;
    }

    this._selectedOption = value;

    // Select new option
    const newOptionEntity = this.menuUiEntities[this._selectedOption + 1]; // +1 to skip title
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
    super.enter();
    this.eventBus.publish("playMusic", new PlayMusicEvent("level1"));
    this.eventBus.subscribe("keyDown", this.handleKeyDown);
    this.eventBus.subscribe("themeChanged", this.handleThemeChange);
    this.loadBackground();

    const canvas = this.game.getCanvas();

    // Title
    const title = this.entityManager.createEntity();
    this.entityManager.addComponent(
      title,
      new PositionComponent(
        new Vector2(canvas.width / 2, canvas.height / 2 - 150)
      )
    );
    this.entityManager.addComponent(
      title,
      new TextComponent(
        "Circles",
        "100px Arial",
        "#FFFFFF",
        "center",
        undefined,
        6
      )
    );
    this.entityManager.addComponent(title, new AnimatedGradientComponent());
    this.titleEntity = title;
    this.menuUiEntities.push(title);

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
      this.menuUiEntities.push(entity);
    });

    this.updateTitleShadow();
  }

  public exit(): void {
    super.exit();
    this.eventBus.unsubscribe("keyDown", this.handleKeyDown);
    this.eventBus.unsubscribe("themeChanged", this.handleThemeChange);
    [...this.menuUiEntities, ...this.backgroundEntities].forEach((entity) => {
      this.entityManager.destroyEntity(entity);
    });
    this.menuUiEntities = [];
    this.backgroundEntities = [];
  }

  public update(deltaTime: number, time: number): void {
    // Update text colors based on selection
    this.menuUiEntities.forEach((entity) => {
      const uiComponent = this.entityManager.getComponent<UIComponent>(
        entity,
        "UIComponent"
      );
      const textComponent = this.entityManager.getComponent<TextComponent>(
        entity,
        "TextComponent"
      );
      if (uiComponent && textComponent && entity !== this.titleEntity) {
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
      const selectedEntity = this.menuUiEntities[this.selectedOption + 1];
      const uiComponent = this.entityManager.getComponent<UIComponent>(
        selectedEntity,
        "UIComponent"
      );
      uiComponent?.onClickAction?.();
    }
  };

  private selectOption(option: string) {
    if (option === "Start Game") {
      this.eventBus.publish(
        "changeState",
        new ChangeStateEvent("readyToStart")
      );
    } else if (option === "Leaderboards") {
      this.eventBus.publish("changeState", new ChangeStateEvent("leaderboard"));
    }
  }

  private handleThemeChange = (_event: ThemeChangedEvent) => {
    this.updateTitleShadow();
  };

  private updateTitleShadow(): void {
    const titleTextComponent = this.entityManager.getComponent<TextComponent>(
      this.titleEntity,
      "TextComponent"
    );
    if (titleTextComponent) {
      const themeColors = ThemeSystem.getInstance().getThemeColors();
      titleTextComponent.shadowColor = themeColors.shadow;
    }
  }

  private loadBackground(): void {
    const level = levels[0];
    if (!level) return;

    level.entities.forEach((config: EntityConfig) => {
      const entity = createEntityFromConfig(this.entityManager, config);
      this.backgroundEntities.push(entity);
    });
  }
}

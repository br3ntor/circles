import { Game } from "../game";
import { MenuState } from "./MenuState";
import { ChangeStateEvent } from "../events/GameEvents";
import { MenuOptionHoveredEvent } from "../events/UIEvents";
import { PlayMusicEvent } from "../events/AudioEvents";
import { KeyDownEvent } from "../events/InputEvents";
import { ThemeChangedEvent } from "../events/ThemeEvents";
import { ThemeSystem } from "../systems/ThemeSystem";
import { Entity } from "../core/EntityManager";
import { PositionComponent } from "../components";
import { TextComponent } from "../components/TextComponent";
import { Vector2 } from "../lib/Vector2";
import { AnimatedGradientComponent } from "../components/AnimatedGradientComponent";
import { ClickableComponent } from "../components/ClickableComponent";
import { BoundingBoxComponent } from "../components/BoundingBoxComponent";
import { UIComponent } from "../components/UIComponent";
import { gameConfig } from "../config/game-config";

export class MainMenuState extends MenuState {
  private options = ["Start Game", "Leaderboards"];
  private menuUiEntities: Entity[] = [];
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

    this._selectedOption = value;

    this.updateMenuColors();
    this.eventBus.publish("playSound", { name: "menuSelect" });
  }

  public enter(): void {
    super.enter();
    this.eventBus.publish("playMusic", new PlayMusicEvent("level1"));
    this.eventBus.subscribe("keyDown", this.handleKeyDown);
    this.eventBus.subscribe("themeChanged", this.handleThemeChange);
    this.eventBus.subscribe("menuOptionHovered", this.handleMenuOptionHovered);
    this.eventBus.subscribe("resizeStart", this.handleResizeStart);
    this.eventBus.subscribe("resizeEnd", this.handleResizeEnd);
    this.createMenuEntities();
  }

  public exit(): void {
    super.exit();
    this.eventBus.unsubscribe("keyDown", this.handleKeyDown);
    this.eventBus.unsubscribe("themeChanged", this.handleThemeChange);
    this.eventBus.unsubscribe(
      "menuOptionHovered",
      this.handleMenuOptionHovered
    );
    this.eventBus.unsubscribe("resizeStart", this.handleResizeStart);
    this.eventBus.unsubscribe("resizeEnd", this.handleResizeEnd);

    this.menuUiEntities.forEach((entity) => {
      this.entityManager.destroyEntity(entity);
    });
    this.menuUiEntities = [];
  }

  public update(_deltaTime: number, _time: number): void {
    // No-op
  }

  public onResize(width: number, height: number): void {
    this.menuUiEntities.forEach((entity) => {
      this.entityManager.destroyEntity(entity);
    });
    this.menuUiEntities = [];

    MenuState.cleanup(this.entityManager);
    this.loadBackground();

    this.createMenuEntities();
  }

  private handleResizeStart = () => {
    this.game.freezeSimulation();
  };

  private handleResizeEnd = () => {
    this.game.unfreezeSimulation();
  };

  private handleKeyDown = (event: KeyDownEvent) => {
    if (event.key === "ArrowUp") {
      this.selectedOption =
        (this.selectedOption - 1 + this.options.length) % this.options.length;
    } else if (event.key === "ArrowDown") {
      this.selectedOption = (this.selectedOption + 1) % this.options.length;
    } else if (event.key === "Enter" || event.key === " ") {
      this.eventBus.publish("playSound", { name: "menuSelect" });
      this.selectOption(this.options[this.selectedOption]);
    }
  };

  private handleMenuOptionHovered = (event: MenuOptionHoveredEvent) => {
    const index = this.menuUiEntities.findIndex(
      (entity) => entity === event.entityId
    );
    // The first entity is the title, so we subtract 1 to get the correct option index
    if (index > 0) {
      this.selectedOption = index - 1;
    }
  };

  private selectOption(option: string) {
    if (option === "Start Game") {
      MenuState.cleanup(this.entityManager);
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
    this.updateMenuColors();
  };

  private updateMenuColors(): void {
    this.menuUiEntities.forEach((entity, index) => {
      if (index > 0) {
        // Skip title
        const textComponent = this.entityManager.getComponent<TextComponent>(
          entity,
          "TextComponent"
        );
        if (textComponent) {
          const theme = ThemeSystem.getInstance().getCurrentTheme();
          textComponent.color =
            index - 1 === this._selectedOption
              ? gameConfig.theme[theme].primary
              : gameConfig.theme[theme].muted;
        }
      }
    });
  }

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
  private createMenuEntities(): void {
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
      const theme = ThemeSystem.getInstance().getCurrentTheme();
      const color =
        index === this.selectedOption
          ? gameConfig.theme[theme].primary
          : gameConfig.theme[theme].muted;

      const textComponent = new TextComponent(option, "30px Arial", color);
      this.entityManager.addComponent(entity, textComponent);
      this.entityManager.addComponent(entity, new UIComponent());

      // FIXME: This is a temporary solution. The bounding box should be
      // calculated dynamically based on the rendered text width.
      this.entityManager.addComponent(
        entity,
        new BoundingBoxComponent(200, 30)
      );

      this.entityManager.addComponent(
        entity,
        new ClickableComponent(() => this.selectOption(option))
      );

      this.menuUiEntities.push(entity);
    });

    this.updateTitleShadow();
  }
}

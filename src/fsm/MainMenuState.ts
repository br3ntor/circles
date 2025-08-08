import { Game } from "../game";
import { State } from "./State";
import { EventBus } from "../systems/EventBus";
import { ChangeStateEvent } from "../events/GameEvents";
import { PlayMusicEvent } from "../events/AudioEvents";
import { KeyDownEvent } from "../events/InputEvents";
import { EntityManager, Entity } from "../systems/EntityManager";
import { PositionComponent } from "../components/PositionComponent";
import { TextComponent } from "../components/TextComponent";
import { UIComponent } from "../components/UIComponent";
import { Vector2 } from "../lib/Vector2";
import { BoundingBoxComponent } from "../components/BoundingBoxComponent";
import { ClickableComponent } from "../components/ClickableComponent";
import { gameConfig } from "../config/game-config";
import { AudioSystem } from "../systems/AudioSystem";
import { ThemeSystem } from "../systems/ThemeSystem";
import { AnimatedGradientComponent } from "../components/AnimatedGradientComponent";
import { levels } from "../config/ecs/level-configs";
import { EntityConfig } from "../entity-factories/types";
import { createEntityFromConfig } from "../entity-factories/createEntity";

export class MainMenuState extends State {
  private options = ["Start Game", "Leaderboards"];
  private uiEntities: Entity[] = [];
  private backgroundEntities: Entity[] = [];
  private _selectedOption = 0;
  private titleEntity!: Entity;
  private audioSystem: AudioSystem;
  private themeManager: ThemeSystem;
  private soundIconEntity!: Entity;
  private themeIconEntity!: Entity;

  constructor(
    game: Game,
    private eventBus: EventBus,
    private entityManager: EntityManager
  ) {
    super(game);
    this.audioSystem = game.getAudioSystem();
    this.themeManager = ThemeSystem.getInstance();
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
    this.eventBus.publish("playMusic", new PlayMusicEvent("level1"));
    this.eventBus.subscribe("keyDown", this.handleKeyDown);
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
    this.uiEntities.push(title);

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

    // Sound Icon
    const soundIcon = this.entityManager.createEntity();
    const soundIconConfig = gameConfig.ui.soundIcon;
    this.entityManager.addComponent(
      soundIcon,
      new PositionComponent(new Vector2(soundIconConfig.x, soundIconConfig.y))
    );
    this.entityManager.addComponent(
      soundIcon,
      new TextComponent("🔊", "30px Arial", "#FFFFFF", "left")
    );
    this.entityManager.addComponent(
      soundIcon,
      new BoundingBoxComponent(soundIconConfig.width, soundIconConfig.height)
    );
    this.entityManager.addComponent(
      soundIcon,
      new ClickableComponent(() => {
        this.eventBus.publish("toggleMute");
        this.updateSoundIcon();
      })
    );
    this.soundIconEntity = soundIcon;
    this.uiEntities.push(soundIcon);

    // Theme Icon
    const themeIcon = this.entityManager.createEntity();
    const themeIconConfig = gameConfig.ui.themeIcon;
    this.entityManager.addComponent(
      themeIcon,
      new PositionComponent(new Vector2(themeIconConfig.x, themeIconConfig.y))
    );
    this.entityManager.addComponent(
      themeIcon,
      new TextComponent("🌙", "30px Arial", "#FFFFFF", "left")
    );
    this.entityManager.addComponent(
      themeIcon,
      new BoundingBoxComponent(themeIconConfig.width, themeIconConfig.height)
    );
    this.entityManager.addComponent(
      themeIcon,
      new ClickableComponent(() => {
        this.themeManager.toggleTheme();
        this.updateThemeIcon();
        this.updateTitleShadow();
      })
    );
    this.themeIconEntity = themeIcon;
    this.uiEntities.push(themeIcon);

    this.updateSoundIcon();
    this.updateThemeIcon();
    this.updateTitleShadow();
  }

  public exit(): void {
    this.eventBus.unsubscribe("keyDown", this.handleKeyDown);
    [...this.uiEntities, ...this.backgroundEntities].forEach((entity) => {
      this.entityManager.destroyEntity(entity);
    });
    this.uiEntities = [];
    this.backgroundEntities = [];
  }

  public update(deltaTime: number, time: number): void {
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
      const selectedEntity = this.uiEntities[this.selectedOption + 1];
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

  private updateSoundIcon(): void {
    const soundIconText = this.entityManager.getComponent<TextComponent>(
      this.soundIconEntity,
      "TextComponent"
    );
    if (soundIconText) {
      soundIconText.text = this.audioSystem.getMuted() ? "🔇" : "🔊";
    }
  }

  private updateTitleShadow(): void {
    const titleTextComponent = this.entityManager.getComponent<TextComponent>(
      this.titleEntity,
      "TextComponent"
    );
    if (titleTextComponent) {
      const currentTheme = this.themeManager.getCurrentTheme();
      titleTextComponent.shadowColor =
        currentTheme === "dark"
          ? "rgba(255, 255, 255, 0.5)"
          : "rgba(0, 0, 0, 0.5)";
    }
  }

  private updateThemeIcon(): void {
    const themeIconText = this.entityManager.getComponent<TextComponent>(
      this.themeIconEntity,
      "TextComponent"
    );
    if (themeIconText) {
      themeIconText.text =
        this.themeManager.getCurrentTheme() === "dark" ? "🔆" : "🌙";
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

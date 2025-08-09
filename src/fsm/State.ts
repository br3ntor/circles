import { BoundingBoxComponent } from "../components/BoundingBoxComponent";
import { ClickableComponent } from "../components/ClickableComponent";
import { PositionComponent } from "../components/PositionComponent";
import { TextComponent } from "../components/TextComponent";
import { gameConfig } from "../config/game-config";
import type { Game } from "../game";
import { Vector2 } from "../lib/Vector2";
import { AudioSystem } from "../systems/AudioSystem";
import { EntityManager, Entity } from "../systems/EntityManager";
import { EventBus } from "../systems/EventBus";
import { ThemeSystem } from "../systems/ThemeSystem";

export abstract class State {
  protected game: Game;
  protected entityManager: EntityManager;
  protected eventBus: EventBus;
  protected audioSystem: AudioSystem;
  protected themeManager: ThemeSystem;

  protected soundIconEntity!: Entity;
  protected themeIconEntity!: Entity;
  protected uiEntities: Entity[] = [];

  constructor(game: Game) {
    this.game = game;
    this.entityManager = game.getEntityManager();
    this.eventBus = game.getEventBus();
    this.audioSystem = game.getAudioSystem();
    this.themeManager = ThemeSystem.getInstance();
  }

  public enter(): void {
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
      })
    );
    this.themeIconEntity = themeIcon;
    this.uiEntities.push(themeIcon);

    this.updateSoundIcon();
    this.updateThemeIcon();
  }

  public exit(): void {
    this.uiEntities.forEach((entity) => {
      this.entityManager.destroyEntity(entity);
    });
    this.uiEntities = [];
  }

  public abstract update(deltaTime: number, time: number): void;
  public draw(ctx: CanvasRenderingContext2D): void {}
  public handleInput(event: MouseEvent | KeyboardEvent): void {}

  protected updateSoundIcon(): void {
    const soundIconText = this.entityManager.getComponent<TextComponent>(
      this.soundIconEntity,
      "TextComponent"
    );
    if (soundIconText) {
      soundIconText.text = this.audioSystem.getMuted() ? "🔇" : "🔊";
    }
  }

  protected updateThemeIcon(): void {
    const themeIconText = this.entityManager.getComponent<TextComponent>(
      this.themeIconEntity,
      "TextComponent"
    );
    if (themeIconText) {
      themeIconText.text =
        this.themeManager.getCurrentTheme() === "dark" ? "🔆" : "🌙";
    }
  }
}

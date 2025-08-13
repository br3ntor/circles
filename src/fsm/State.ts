import { BoundingBoxComponent } from "../components/BoundingBoxComponent";
import { ClickableComponent } from "../components/ClickableComponent";
import { PositionComponent } from "../components";
import { ImageComponent } from "../components/ImageComponent";
import { UIComponent } from "../components/UIComponent";
import { gameConfig } from "../config/game-config";
import type { Game } from "../game";
import { Vector2 } from "../lib/Vector2";
import { AssetManager } from "../systems/AssetManager";
import { AudioSystem } from "../systems/AudioSystem";
import { EntityManager, Entity } from "../systems/EntityManager";
import { EventBus } from "../systems/EventBus";
import { ThemeSystem } from "../systems/ThemeSystem";

export abstract class State {
  protected game: Game;
  protected entityManager: EntityManager;
  protected eventBus: EventBus;
  protected audioSystem: AudioSystem;
  protected assetManager: AssetManager;
  protected themeManager: ThemeSystem;

  protected soundIconEntity!: Entity;
  protected themeIconEntity!: Entity;
  protected uiEntities: Entity[] = [];

  constructor(game: Game) {
    this.game = game;
    this.entityManager = game.getEntityManager();
    this.eventBus = game.getEventBus();
    this.audioSystem = game.getAudioSystem();
    this.assetManager = game.getAssetManager();
    this.themeManager = ThemeSystem.getInstance();
  }

  public enter(): void {}

  public exit(): void {}

  public abstract update(deltaTime: number, time: number): void;
  public draw(ctx: CanvasRenderingContext2D): void {}
  public handleInput(event: MouseEvent | KeyboardEvent): void {}
}

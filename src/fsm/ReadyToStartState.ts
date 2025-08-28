import { State } from "./State";
import { Game } from "../game";
import { ChangeStateEvent } from "../events/GameEvents";
import { ThemeChangedEvent } from "../events/ThemeEvents";
import { KeyDownEvent } from "../events/InputEvents";
import { Entity } from "../core/EntityManager";
import {
  ClickableComponent,
  PositionComponent,
  RenderComponent,
} from "../components";
import { TextComponent } from "../components/TextComponent";
import { gameConfig } from "../config/game-config";
import { Vector2 } from "../lib/Vector2";
import { levels } from "../config/ecs/level-configs";
import { createEntityFromConfig } from "../entity-factories/createEntity";
import { createGuardian } from "../entity-factories/createGuardian";
import { ThemeSystem } from "../systems/ThemeSystem";
import { WallComponent } from "../components/wall/WallComponent";

export class ReadyToStartState extends State {
  private player: Entity | null = null;
  private levelEntities: Entity[] = [];
  private particleEntities: Entity[] = [];
  private wallEntity: Entity | null = null;
  private readyToStartUiEntities: Entity[] = [];
  constructor(game: Game) {
    super(game);
  }

  public enter(previousStateName?: string | null): void {
    super.enter(previousStateName);
    this.game.freezeSimulation();
    this.eventBus.subscribe("keyDown", this.handleKeyDown);
    this.eventBus.subscribe("themeChanged", this.handleThemeChange);

    if (previousStateName === "transition") return;
    // if (previousStateName === "mainMenu") {
    const setup = this.game.loadLevelSetup();
    if (!setup || setup.wall === -1) {
      // Handle level not found
      this.eventBus.publish("changeState", new ChangeStateEvent("mainMenu"));
      return;
    }
    this.wallEntity = setup.wall;
    this.readyToStartUiEntities = setup.uiElements;
    this.levelEntities = setup.levelEntities;
    this.particleEntities = setup.particleEntities;
    // }
  }

  public exit(nextState?: string): void {
    super.exit();
    this.game.unfreezeSimulation();
    this.eventBus.unsubscribe("keyDown", this.handleKeyDown);
    this.eventBus.unsubscribe("themeChanged", this.handleThemeChange);

    // Destroy the wall
    if (this.wallEntity) {
      this.entityManager.destroyEntity(this.wallEntity);
    }

    this.readyToStartUiEntities.forEach((entity) => {
      this.entityManager.destroyEntity(entity);
    });
    this.readyToStartUiEntities = [];

    if (nextState === "mainMenu") {
      this.levelEntities.forEach((entity) => {
        this.entityManager.destroyEntity(entity);
      });
      this.levelEntities = [];
    }
  }

  public update(deltaTime: number, time: number): void {}

  public onResize(width: number, height: number): void {
    // Clean up existing entities
    this.levelEntities.forEach((entity) => {
      this.entityManager.destroyEntity(entity);
    });
    this.levelEntities = [];

    this.particleEntities.forEach((entity) => {
      this.entityManager.destroyEntity(entity);
    });
    this.particleEntities = [];

    this.readyToStartUiEntities.forEach((entity) => {
      this.entityManager.destroyEntity(entity);
    });
    this.readyToStartUiEntities = [];

    // Re-create entities
    const setup = this.game.loadLevelSetup();
    if (!setup || setup.wall === -1) {
      // Handle level not found
      this.eventBus.publish("changeState", new ChangeStateEvent("mainMenu"));
      return;
    }
    this.wallEntity = setup.wall;
    this.readyToStartUiEntities = setup.uiElements;
    this.levelEntities = setup.levelEntities;
    this.particleEntities = setup.particleEntities;
  }

  private handleKeyDown = (event: KeyDownEvent) => {
    if (event.key === " " || event.key === "Space") {
      this.startGame();
    } else if (event.key === "Escape") {
      this.eventBus.publish("changeState", new ChangeStateEvent("mainMenu"));
    }
  };

  private startGame = () => {
    this.eventBus.publish("changeState", new ChangeStateEvent("playing"));
  };

  private handleThemeChange = (event: ThemeChangedEvent) => {
    this.readyToStartUiEntities.forEach((entity) => {
      const textComponent = this.entityManager.getComponent<TextComponent>(
        entity,
        "TextComponent"
      );
      if (textComponent) {
        textComponent.color = event.theme.primary;
      }
    });
  };
}

import { State } from "./State";
import { IGameContext } from "../core/GameContext";
import { Game } from "../game";
import { ChangeStateEvent } from "../events/GameEvents";
import { ThemeChangedEvent } from "../events/ThemeEvents";
import { KeyDownEvent } from "../events/InputEvents";
import { Entity } from "../managers/EntityManager";
import { TextComponent } from "../components/TextComponent";
import { WallComponent } from "../components/wall/WallComponent";
import { PlayerTagComponent } from "../components/PlayerTagComponent";
import { GoalComponent } from "../components/GoalComponent";
import { GuardianComponent } from "../components/GuardianComponent";
import { ParticleComponent } from "../components/ParticleComponent";
import { VelocityComponent } from "../components/core/VelocityComponent";
import { FrozenComponent } from "../components/FrozenComponent";

/**
 * You see, I dont like these entity categories,
 */
export class ReadyToStartState extends State {
  private particleEntities: Entity[] = [];
  private wallEntity: Entity | null = null;
  private startMessageEntity: Entity | null = null;
  private playerEntity: number | null = null;
  private goalEntity: Entity | null = null;
  private guardianEntities: Entity[] = [];
  constructor(game: Game, context: IGameContext) {
    super(game, context);
  }

  public enter(previousStateName?: string | null): void {
    super.enter(previousStateName);
    this.game.freezeSimulation();
    this.eventBus.subscribe("keyDown", this.handleKeyDown);
    this.eventBus.subscribe("themeChanged", this.handleThemeChange);

    if (previousStateName === "transition") {
      this.wallEntity = this.entityManager.queryEntities([WallComponent.name])[0];
      this.startMessageEntity = this.entityManager.queryEntities([
        TextComponent.name,
      ])[0]; // This is brittle, assumes it's the only text
      this.playerEntity =
        this.entityManager.queryEntities([PlayerTagComponent.name])[0] ?? null;
      this.goalEntity =
        this.entityManager.queryEntities([GoalComponent.name])[0] ?? null;
      this.guardianEntities = this.entityManager.queryEntities([
        GuardianComponent.name,
      ]);
      this.particleEntities = this.entityManager.queryEntities([
        ParticleComponent.name,
      ]);
    } else {
      // I Think we'll only ever enter this state from main menu.
      const setup = this.game.getLevelManager().loadLevelSetup();
      if (!setup) {
        // Handle level not found
        this.eventBus.publish("changeState", new ChangeStateEvent("mainMenu"));
        return;
      }
      this.wallEntity = setup.wallEntity;
      this.startMessageEntity = setup.startMessageEntity;
      this.particleEntities = setup.particleEntities;
      this.playerEntity = setup.playerEntity;
      this.goalEntity = setup.goalEntity ?? null;
      this.guardianEntities = setup.guardianEntities;
    }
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

    if (this.startMessageEntity) {
      this.entityManager.destroyEntity(this.startMessageEntity);
    }

    if (nextState === "mainMenu") {
      if (this.playerEntity) {
        this.entityManager.destroyEntity(this.playerEntity);
      }
      if (this.goalEntity) {
        this.entityManager.destroyEntity(this.goalEntity);
      }
      this.guardianEntities.forEach((entity) => {
        this.entityManager.destroyEntity(entity);
      });
      this.guardianEntities = [];
    }
  }

  public update(deltaTime: number, time: number): void {}

  public onResize(width: number, height: number): void {
    // Clean up existing entities
    if (this.playerEntity) {
      this.entityManager.destroyEntity(this.playerEntity);
    }
    if (this.goalEntity) {
      this.entityManager.destroyEntity(this.goalEntity);
    }
    this.guardianEntities.forEach((entity) => {
      this.entityManager.destroyEntity(entity);
    });
    this.guardianEntities = [];

    this.particleEntities.forEach((entity) => {
      this.entityManager.destroyEntity(entity);
    });
    this.particleEntities = [];

    if (this.startMessageEntity) {
      this.entityManager.destroyEntity(this.startMessageEntity);
    }

    // Re-create entities
    const setup = this.game.getLevelManager().loadLevelSetup();
    if (!setup) {
      // Handle level not found
      this.eventBus.publish("changeState", new ChangeStateEvent("mainMenu"));
      return;
    }
    this.wallEntity = setup.wallEntity;
    this.startMessageEntity = setup.startMessageEntity;
    this.particleEntities = setup.particleEntities;
    this.playerEntity = setup.playerEntity;
    this.goalEntity = setup.goalEntity ?? null;
    this.guardianEntities = setup.guardianEntities;
  }

  private handleKeyDown = (event: KeyDownEvent) => {
    console.log("Pressing space.");
    if (event.key === " " || event.key === "Space") {
      this.startGame();
    } else if (event.key === "Escape") {
      this.eventBus.publish("changeState", new ChangeStateEvent("mainMenu"));
    }
  };

  private startGame = () => {
    // We need to remove frozencomponent from all entities with velocity here.
    // Un-freeze all entities with a velocity
    // Or maybe we should do in playing state.
    const entitiesToUnFreeze = this.entityManager.queryEntities([
      VelocityComponent.name,
    ]);

    for (const entity of entitiesToUnFreeze) {
      this.entityManager.removeComponent(entity, FrozenComponent.name);
    }

    this.eventBus.publish("changeState", new ChangeStateEvent("playing"));
  };

  private handleThemeChange = (event: ThemeChangedEvent) => {
    if (this.startMessageEntity) {
      const textComponent = this.entityManager.getComponent<TextComponent>(
        this.startMessageEntity,
        TextComponent.name
      );
      if (textComponent) {
        textComponent.color = event.theme.primary;
      }
    }
  };
}

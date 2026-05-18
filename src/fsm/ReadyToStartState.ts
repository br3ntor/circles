import { State } from "./State";
import { IGameContext } from "../core/GameContext";
import { Game } from "../game";
import { ChangeStateEvent } from "../events/GameEvents";
import { ThemeChangedEvent } from "../events/ThemeEvents";
import { KeyDownEvent } from "../events/InputEvents";
import { TextComponent } from "../components/TextComponent";
import { VelocityComponent } from "../components/core/VelocityComponent";
import { FrozenComponent } from "../components/FrozenComponent";

export class ReadyToStartState extends State {
  constructor(game: Game, context: IGameContext) {
    super(game, context);
  }

  public enter(previousStateName?: string | null): void {
    super.enter(previousStateName);
    this.game.freezeSimulation();
    this.eventBus.subscribe("keyDown", this.handleKeyDown);
    this.eventBus.subscribe("themeChanged", this.handleThemeChange);

    if (previousStateName !== "transition") {
      this.context.levelSetupSystem.loadLevel(
        this.context.levelSetupSystem.currentLevel
      );
    }
  }

  public exit(nextState?: string): void {
    super.exit();
    this.game.unfreezeSimulation();
    this.eventBus.unsubscribe("keyDown", this.handleKeyDown);
    this.eventBus.unsubscribe("themeChanged", this.handleThemeChange);

    if (nextState === "mainMenu") {
      this.context.levelSetupSystem.cleanupGameplay();
    }
    this.context.levelSetupSystem.cleanupPreGame();
  }

  public update(deltaTime: number, time: number): void {}

  public onResize(width: number, height: number): void {
    this.context.levelSetupSystem.cleanupPreGame();
    this.context.levelSetupSystem.cleanupGameplay();
    this.context.levelSetupSystem.loadLevel(
      this.context.levelSetupSystem.currentLevel
    );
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
    const entitiesToUnFreeze = this.entityManager.queryEntities([
      VelocityComponent.name,
    ]);

    for (const entity of entitiesToUnFreeze) {
      this.entityManager.removeComponent(entity, FrozenComponent.name);
    }

    this.eventBus.publish("changeState", new ChangeStateEvent("playing"));
  };

  private handleThemeChange = (event: ThemeChangedEvent) => {
    const startMessageEntity =
      this.context.levelSetupSystem.getStartMessageEntity();
    if (startMessageEntity) {
      const textComponent = this.entityManager.getComponent<TextComponent>(
        startMessageEntity,
        TextComponent.name
      );
      if (textComponent) {
        textComponent.color = event.theme.primary;
      }
    }
  };
}

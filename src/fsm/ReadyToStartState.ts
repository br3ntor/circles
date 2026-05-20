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
      this.context.levelManager.loadLevel(
        this.context.levelManager.currentLevel
      );
    }
  }

  public exit(nextState?: string): void {
    super.exit(nextState);
    this.game.unfreezeSimulation();
    this.eventBus.unsubscribe("keyDown", this.handleKeyDown);
    this.eventBus.unsubscribe("themeChanged", this.handleThemeChange);

    if (nextState === "mainMenu") {
      this.context.levelManager.cleanupGameplay();
    }
    this.context.levelManager.cleanupPreGame();
  }

  public update(deltaTime: number, time: number): void {}

  public onResize(width: number, height: number): void {
    this.context.levelManager.cleanupPreGame();
    this.context.levelManager.cleanupGameplay();
    this.context.levelManager.loadLevel(
      this.context.levelManager.currentLevel
    );
  }

  private handleKeyDown = (event: KeyDownEvent) => {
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
      this.context.levelManager.getStartMessageEntity();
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

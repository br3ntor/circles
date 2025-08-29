import { MenuState } from "./MenuState";
import { Game } from "../game";
import { IGameContext } from "../core/GameContext";
import { ChangeStateEvent } from "../events/GameEvents";
import { KeyDownEvent } from "../events/InputEvents";
import { PositionComponent } from "../components";
import { TextComponent } from "../components/TextComponent";
import { Vector2 } from "../lib/Vector2";
import { gameConfig } from "../config/game-config";
import { AnimatedGradientComponent } from "../components/AnimatedGradientComponent";
import { ThemeSystem } from "../systems/ThemeSystem";

export class LeaderboardState extends MenuState {
  private leaderboard: { name: string; score: number }[] = [
    { name: "Player 1", score: 1000 },
    { name: "Player 2", score: 900 },
    { name: "Player 3", score: 800 },
    { name: "Player 4", score: 700 },
    { name: "Player 5", score: 600 },
  ];

  constructor(game: Game, context: IGameContext) {
    super(game, context);
  }

  public enter(previousStateName?: string | null): void {
    super.enter(previousStateName);
    this.eventBus.subscribe("keyDown", this.handleKeyDown);
  }

  public exit(): void {
    super.exit();
    this.eventBus.unsubscribe("keyDown", this.handleKeyDown);
  }

  public update(deltaTime: number, time: number): void {
    //
  }

  protected createUI(): void {
    const canvas = this.context.canvas;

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
        "Leaderboard",
        gameConfig.ui.leaderboard.titleFont,
        "#FFFFFF", // This color will be overridden by the gradient
        "center",
        gameConfig.theme[ThemeSystem.getInstance().getCurrentTheme()].shadow,
        6, // shadowBlur
        0, // shadowOffsetX
        0 // shadowOffsetY
      )
    );
    this.entityManager.addComponent(title, new AnimatedGradientComponent());
    this.uiEntities.push(title);

    // Leaderboard Entries
    const theme = ThemeSystem.getInstance().getCurrentTheme();
    const primaryColor = gameConfig.theme[theme].primary;
    this.leaderboard.forEach((entry, index) => {
      const entity = this.entityManager.createEntity();
      this.entityManager.addComponent(
        entity,
        new PositionComponent(
          new Vector2(canvas.width / 2, canvas.height / 2 - 50 + index * 50)
        )
      );
      this.entityManager.addComponent(
        entity,
        new TextComponent(
          `${entry.name}: ${entry.score}`,
          gameConfig.ui.leaderboard.entryFont,
          primaryColor
        )
      );
      this.uiEntities.push(entity);
    });

    // Return Text
    const returnText = this.entityManager.createEntity();
    this.entityManager.addComponent(
      returnText,
      new PositionComponent(new Vector2(canvas.width / 2, canvas.height - 100))
    );
    this.entityManager.addComponent(
      returnText,
      new TextComponent(
        "Press Enter to return",
        gameConfig.ui.leaderboard.returnFont,
        primaryColor
      )
    );
    this.uiEntities.push(returnText);
  }

  protected cleanupUI(): void {
    this.uiEntities.forEach((entity) => {
      this.entityManager.destroyEntity(entity);
    });
    this.uiEntities = [];
  }

  private handleKeyDown = (event: KeyDownEvent) => {
    if (event.key === "Escape" || event.key === "Enter" || event.key === " ") {
      this.eventBus.publish("playSound", { name: "menu-select" });
      this.eventBus.publish("changeState", new ChangeStateEvent("mainMenu"));
    }
  };
}

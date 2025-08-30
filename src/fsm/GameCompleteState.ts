import { State } from "./State";
import { Game } from "../game";
import { IGameContext } from "../core/GameContext";
import { ChangeStateEvent } from "../events/GameEvents";
import { KeyDownEvent, ClickEvent } from "../events/InputEvents";
import { Entity } from "../managers/EntityManager";
import { PositionComponent } from "../components";
import { TextComponent } from "../components/TextComponent";
import { gameConfig } from "../config/game-config";
import { Vector2 } from "../lib/Vector2";
import { ScoreSystem } from "../systems/ScoreSystem";

export class GameCompleteState extends State {
  private fadeAlpha = 0;
  private gameCompleteUiEntities: Entity[] = [];
  private scoreManager: ScoreSystem;

  constructor(game: Game, context: IGameContext) {
    super(game, context);
    this.scoreManager = ScoreSystem.getInstance();
  }

  public enter(previousStateName?: string | null): void {
    super.enter(previousStateName);
    this.eventBus.subscribe("keyDown", this.handleKeyDown);
    this.eventBus.subscribe("click", this.handleClick);

    const canvas = this.context.canvas;
    const score = this.scoreManager.calculateScore();
    const totalTime = this.scoreManager.getTotalTime();
    const formattedTotalTime = this.formatTime(totalTime);

    // "YOU WIN" text
    const winText = this.entityManager.createEntity();
    this.entityManager.addComponent(
      winText,
      new PositionComponent(
        new Vector2(canvas.width / 2, canvas.height / 2 - 100)
      )
    );
    this.entityManager.addComponent(
      winText,
      new TextComponent(
        "YOU WIN",
        gameConfig.ui.gameOverFont,
        `rgba(0, 255, 0, 0)`
      )
    );
    this.gameCompleteUiEntities.push(winText);

    // Total Time
    const timeText = this.entityManager.createEntity();
    this.entityManager.addComponent(
      timeText,
      new PositionComponent(new Vector2(canvas.width / 2, canvas.height / 2))
    );
    this.entityManager.addComponent(
      timeText,
      new TextComponent(
        `Total Time: ${formattedTotalTime}`,
        gameConfig.ui.finalScoreDetailFont,
        `rgba(222, 222, 222, 0)`
      )
    );
    this.gameCompleteUiEntities.push(timeText);

    // Final Score
    const scoreText = this.entityManager.createEntity();
    this.entityManager.addComponent(
      scoreText,
      new PositionComponent(
        new Vector2(canvas.width / 2, canvas.height / 2 + 50)
      )
    );
    this.entityManager.addComponent(
      scoreText,
      new TextComponent(
        `Final Score: ${score}`,
        gameConfig.ui.finalScoreDetailFont,
        `rgba(222, 222, 222, 0)`
      )
    );
    this.gameCompleteUiEntities.push(scoreText);

    // "Click to return" text
    const returnText = this.entityManager.createEntity();
    this.entityManager.addComponent(
      returnText,
      new PositionComponent(
        new Vector2(canvas.width / 2, canvas.height / 2 + 100)
      )
    );
    this.entityManager.addComponent(
      returnText,
      new TextComponent(
        "Click to return to main menu",
        gameConfig.ui.restartFont,
        `rgba(255, 255, 255, 0)`
      )
    );
    this.gameCompleteUiEntities.push(returnText);
  }

  public exit(): void {
    super.exit();
    this.eventBus.unsubscribe("keyDown", this.handleKeyDown);
    this.eventBus.unsubscribe("click", this.handleClick);
    this.gameCompleteUiEntities.forEach((entity) => {
      this.entityManager.destroyEntity(entity);
    });
    this.gameCompleteUiEntities = [];
  }

  public update(deltaTime: number, time: number): void {
    const canvas = this.context.canvas;
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = `rgba(0, 0, 0, ${this.fadeAlpha * 0.5})`; // Fade out the game world
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    if (this.fadeAlpha < 1) {
      this.fadeAlpha += 0.01; // A simple fade-in speed
      this.fadeAlpha = Math.min(this.fadeAlpha, 1);
    }

    this.gameCompleteUiEntities.forEach((entity, index) => {
      const textComponent = this.entityManager.getComponent<TextComponent>(
        entity,
        "TextComponent"
      );
      if (textComponent) {
        if (index === 0) {
          // "YOU WIN" text
          textComponent.color = `rgba(0, 255, 0, ${this.fadeAlpha})`;
        } else {
          textComponent.color = `rgba(222, 222, 222, ${this.fadeAlpha})`;
        }
      }
    });

    if (this.fadeAlpha >= 0.8) {
      const returnTextComponent =
        this.entityManager.getComponent<TextComponent>(
          this.gameCompleteUiEntities[3],
          "TextComponent"
        );
      if (returnTextComponent) {
        returnTextComponent.color = `rgba(255, 255, 255, 1)`;
      }
    }
  }

  private formatTime(timeInSeconds: number): string {
    const minutes = Math.floor(timeInSeconds / 60)
      .toString()
      .padStart(2, "0");
    const seconds = Math.floor(timeInSeconds % 60)
      .toString()
      .padStart(2, "0");
    const milliseconds = Math.floor((timeInSeconds * 100) % 100)
      .toString()
      .padStart(2, "0");
    return `${minutes}:${seconds}:${milliseconds}`;
  }

  private handleKeyDown = (event: KeyDownEvent) => {
    this.returnToMenu();
  };

  private handleClick = (event: ClickEvent) => {
    this.returnToMenu();
  };

  private returnToMenu(): void {
    if (this.fadeAlpha >= 0.8) {
      this.eventBus.publish("changeState", new ChangeStateEvent("mainMenu"));
    }
  }
}

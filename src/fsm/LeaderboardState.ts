import { MenuState } from "./MenuState";
import { Game } from "../game";
import { ChangeStateEvent } from "../events/GameEvents";
import { KeyDownEvent } from "../events/InputEvents";
import { Entity } from "../systems/EntityManager";
import { PositionComponent } from "../components/PositionComponent";
import { TextComponent } from "../components/TextComponent";
import { Vector2 } from "../lib/Vector2";

export class LeaderboardState extends MenuState {
  private leaderboardUiEntities: Entity[] = [];
  private leaderboard: { name: string; score: number }[] = [
    { name: "Player 1", score: 1000 },
    { name: "Player 2", score: 900 },
    { name: "Player 3", score: 800 },
    { name: "Player 4", score: 700 },
    { name: "Player 5", score: 600 },
  ];

  constructor(game: Game) {
    super(game);
  }

  public enter(): void {
    super.enter();
    this.eventBus.subscribe("keyDown", this.handleKeyDown);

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
      new TextComponent("Leaderboard", "50px Arial", "#FFFFFF")
    );
    this.leaderboardUiEntities.push(title);

    // Leaderboard Entries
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
          "30px Arial",
          "#FFFFFF"
        )
      );
      this.leaderboardUiEntities.push(entity);
    });

    // Return Text
    const returnText = this.entityManager.createEntity();
    this.entityManager.addComponent(
      returnText,
      new PositionComponent(new Vector2(canvas.width / 2, canvas.height - 100))
    );
    this.entityManager.addComponent(
      returnText,
      new TextComponent("Press Enter to return", "20px Arial", "#FFFFFF")
    );
    this.leaderboardUiEntities.push(returnText);
  }

  public exit(): void {
    super.exit();
    this.eventBus.unsubscribe("keyDown", this.handleKeyDown);
    this.leaderboardUiEntities.forEach((entity) => {
      this.entityManager.destroyEntity(entity);
    });
    this.leaderboardUiEntities = [];
  }

  public update(deltaTime: number, time: number): void {
    //
  }

  private handleKeyDown = (event: KeyDownEvent) => {
    if (event.key === "Escape" || event.key === "Enter" || event.key === " ") {
      this.eventBus.publish("playSound", { name: "menu-select" });
      this.eventBus.publish("changeState", new ChangeStateEvent("mainMenu"));
    }
  };
}

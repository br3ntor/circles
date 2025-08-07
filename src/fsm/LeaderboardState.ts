import { State } from "./State";
import { Game } from "../game";
import { EventBus } from "../systems/EventBus";
import { ChangeStateEvent } from "../events/GameEvents";
import { KeyDownEvent } from "../events/InputEvents";
import { EntityManager, Entity } from "../systems/EntityManager";
import { PositionComponent } from "../components/PositionComponent";
import { TextComponent } from "../components/TextComponent";
import { Vector2 } from "../lib/Vector2";

export class LeaderboardState extends State {
  private uiEntities: Entity[] = [];
  private leaderboard: { name: string; score: number }[] = [
    { name: "Player 1", score: 1000 },
    { name: "Player 2", score: 900 },
    { name: "Player 3", score: 800 },
    { name: "Player 4", score: 700 },
    { name: "Player 5", score: 600 },
  ];

  constructor(
    game: Game,
    private eventBus: EventBus,
    private entityManager: EntityManager
  ) {
    super(game);
  }

  public enter(): void {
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
    this.uiEntities.push(title);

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
      new TextComponent("Press Enter to return", "20px Arial", "#FFFFFF")
    );
    this.uiEntities.push(returnText);
  }

  public exit(): void {
    this.eventBus.unsubscribe("keyDown", this.handleKeyDown);
    this.uiEntities.forEach((entity) => {
      this.entityManager.destroyEntity(entity);
    });
    this.uiEntities = [];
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

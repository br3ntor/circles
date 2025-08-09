import { State } from "./State";
import { Game } from "../game";
import { ChangeStateEvent } from "../events/GameEvents";
import { KeyDownEvent, ClickEvent } from "../events/InputEvents";
import { Entity } from "../systems/EntityManager";
import { PositionComponent } from "../components/PositionComponent";
import { TextComponent } from "../components/TextComponent";
import { gameConfig } from "../config/game-config";
import { Vector2 } from "../lib/Vector2";

export class ReadyToStartState extends State {
  private readyToStartUiEntities: Entity[] = [];

  constructor(game: Game) {
    super(game);
  }

  public enter(): void {
    super.enter();
    this.eventBus.subscribe("keyDown", this.handleKeyDown);
    this.eventBus.subscribe("click", this.handleClick);

    const canvas = this.game.getCanvas();

    // Start Message
    const startMessage = this.entityManager.createEntity();
    this.entityManager.addComponent(
      startMessage,
      new PositionComponent(new Vector2(canvas.width / 2, canvas.height - 200))
    );
    this.entityManager.addComponent(
      startMessage,
      new TextComponent(
        gameConfig.ui.startMessage,
        gameConfig.ui.startFont,
        "#FFFFFF"
      )
    );
    this.readyToStartUiEntities.push(startMessage);
  }

  public exit(): void {
    super.exit();
    this.eventBus.unsubscribe("keyDown", this.handleKeyDown);
    this.eventBus.unsubscribe("click", this.handleClick);
    this.readyToStartUiEntities.forEach((entity) => {
      this.entityManager.destroyEntity(entity);
    });
    this.readyToStartUiEntities = [];
  }

  public update(deltaTime: number, time: number): void {
    // The barrier is drawn directly since it's a simple line and doesn't fit the ECS model well
    const ctx = this.game.getCanvas().getContext("2d")!;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(100, 0);
    ctx.lineTo(100, this.game.getCanvas().height);
    ctx.lineWidth = 10;
    ctx.strokeStyle = "#DEDEDE"; // This should come from a theme manager later
    ctx.stroke();
    ctx.closePath();
    ctx.restore();
  }

  private handleKeyDown = (event: KeyDownEvent) => {
    if (event.key === " " || event.key === "Space") {
      this.startGame();
    }
  };

  private handleClick = (event: ClickEvent) => {
    this.startGame();
  };

  private startGame(): void {
    this.eventBus.publish("changeState", new ChangeStateEvent("playing"));
  }
}

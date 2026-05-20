import { State } from "./State";
import { IGameContext } from "../core/GameContext";
import { Game } from "../game";
import { PlayMusicEvent } from "../events/AudioEvents";
import { KeyDownEvent } from "../events/InputEvents";
import { Entity } from "../managers/EntityManager";
import { Vector2 } from "../lib/Vector2";
import { formatTime } from "../lib/utils";
import { gameConfig } from "../config/game-config";
import { PositionComponent } from "../components/core/PositionComponent";
import { TextComponent } from "../components/TextComponent";

export class PlayingState extends State {
  private timerEntity!: Entity;

  constructor(game: Game, context: IGameContext) {
    super(game, context);
  }

  public enter(previousStateName?: string | null): void {
    super.enter(previousStateName);
    this.eventBus.publish("playMusic", new PlayMusicEvent("level1"));
    this.eventBus.subscribe("keyDown", this.handleKeyDown);

    this.game.getTimerSystem()?.startTimer();

    this.timerEntity = this.entityManager.createEntity();
    this.entityManager.addComponent(
      this.timerEntity,
      new PositionComponent(
        new Vector2(this.context.canvas.width - 20, 60)
      )
    );
    this.entityManager.addComponent(
      this.timerEntity,
      new TextComponent(
        "00:00:00",
        gameConfig.ui.timerFont,
        "#FFFFFF",
        "right"
      )
    );
  }

  public exit(): void {
    super.exit();
    this.eventBus.unsubscribe("keyDown", this.handleKeyDown);
    this.context.scoreCalculator.setTotalTime(
      this.game.getTimerSystem()?.getElapsedTime() ?? 0
    );
    this.entityManager.destroyEntity(this.timerEntity);
  }

  private handleKeyDown = (event: KeyDownEvent) => {
    if (event.key === "Escape") {
      this.game.pause();
    }
  };

  public update(_deltaTime: number, _time: number): void {
    const elapsedTime = this.game.getTimerSystem()?.getElapsedTime() ?? 0;
    const formattedTime = formatTime(elapsedTime);
    const textComponent = this.entityManager.getComponent<TextComponent>(
      this.timerEntity,
      TextComponent.name
    );
    if (textComponent) {
      textComponent.text = formattedTime;
    }
  }
}

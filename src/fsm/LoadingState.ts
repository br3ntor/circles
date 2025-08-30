import { State } from "./State";
import { Game } from "../game";
import { IGameContext } from "../core/GameContext";
import { ChangeStateEvent } from "../events/GameEvents";
import { Entity } from "../managers/EntityManager";
import { PositionComponent } from "../components";
import { TextComponent } from "../components/TextComponent";
import { Vector2 } from "../lib/Vector2";

export class LoadingState extends State {
  private loadingUiEntities: Entity[] = [];

  constructor(game: Game, context: IGameContext) {
    super(game, context);
  }

  public enter(previousStateName?: string | null): void {
    super.enter(previousStateName);
    const canvas = this.context.canvas;

    const loadingText = this.entityManager.createEntity();
    this.entityManager.addComponent(
      loadingText,
      new PositionComponent(new Vector2(canvas.width / 2, canvas.height / 2))
    );
    this.entityManager.addComponent(
      loadingText,
      new TextComponent("Loading...", "50px Arial", "#FFFFFF")
    );
    this.loadingUiEntities.push(loadingText);

    // This is a placeholder. In a real game, you'd wait for assets to load.
    setTimeout(() => {
      this.eventBus.publish("changeState", new ChangeStateEvent("mainMenu"));
    }, 1000);
  }

  public exit(): void {
    super.exit();
    this.loadingUiEntities.forEach((entity) => {
      this.entityManager.destroyEntity(entity);
    });
    this.loadingUiEntities = [];
  }

  public update(deltaTime: number, time: number): void {
    //
  }
}

import { State } from "./State";
import { Game } from "../game";
import { EventBus } from "../systems/EventBus";
import { ChangeStateEvent } from "../events/GameEvents";
import { EntityManager, Entity } from "../systems/EntityManager";
import { PositionComponent } from "../components/PositionComponent";
import { TextComponent } from "../components/TextComponent";
import { Vector2 } from "../lib/Vector2";

export class LoadingState extends State {
  private uiEntities: Entity[] = [];

  constructor(
    game: Game,
    private eventBus: EventBus,
    private entityManager: EntityManager
  ) {
    super(game);
  }

  public enter(): void {
    const canvas = this.game.getCanvas();

    const loadingText = this.entityManager.createEntity();
    this.entityManager.addComponent(
      loadingText,
      new PositionComponent(new Vector2(canvas.width / 2, canvas.height / 2))
    );
    this.entityManager.addComponent(
      loadingText,
      new TextComponent("Loading...", "50px Arial", "#FFFFFF")
    );
    this.uiEntities.push(loadingText);

    // This is a placeholder. In a real game, you'd wait for assets to load.
    setTimeout(() => {
      this.eventBus.publish("changeState", new ChangeStateEvent("mainMenu"));
    }, 1000);
  }

  public exit(): void {
    this.uiEntities.forEach((entity) => {
      this.entityManager.destroyEntity(entity);
    });
    this.uiEntities = [];
  }

  public update(deltaTime: number, time: number): void {
    //
  }
}

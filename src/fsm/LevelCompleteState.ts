import { State } from "./State";
import { Game } from "../game";
import { IGameContext } from "../core/GameContext";
import { ChangeStateEvent } from "../events/GameEvents";
import { GuardianComponent } from "../components/GuardianComponent";
import { levels } from "../config/ecs/level-configs";

export class LevelCompleteState extends State {
  constructor(game: Game, context: IGameContext) {
    super(game, context);
  }

  public enter(previousStateName?: string | null): void {
    super.enter(previousStateName);
    this.eventBus.publish("playSound", { name: "level-complete" });

    // Set all guardians to closing state
    const guardians = this.entityManager.queryEntities([GuardianComponent.name]);
    for (const guardianEntity of guardians) {
      const guardianComponent = this.entityManager.getComponent(
        guardianEntity,
        GuardianComponent.name
      ) as GuardianComponent;
      guardianComponent.state = "closing";
    }
  }

  // Once all guardians are returned to their origin position
  // Then we will start the level transition animation by entering the
  // transition state
  public update(deltaTime: number, time: number): void {
    const guardians = this.entityManager.queryEntities([GuardianComponent.name]);
    const allGuardiansReturned = guardians.every((guardianEntity) => {
      const guardianComponent = this.entityManager.getComponent(
        guardianEntity,
        GuardianComponent.name
      ) as GuardianComponent;
      return guardianComponent.state === "returned";
    });

    if (allGuardiansReturned) {
      if (this.game.getLevelManager().currentLevel >= levels.length - 1) {
        this.eventBus.publish(
          "changeState",
          new ChangeStateEvent("gameComplete")
        );
      } else {
        // this.game.currentLevel++;
        this.eventBus.publish(
          "changeState",
          new ChangeStateEvent("transition")
        );
      }
    }
  }
}

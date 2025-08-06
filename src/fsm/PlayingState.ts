import { LevelState } from "./LevelState";
import { GameOverState } from "./GameOverState";
import { LevelCompleteState } from "./LevelCompleteState";
import { Player } from "../game-objects/Player";
import { Particle } from "../game-objects/Particle";
import { Guardian } from "../game-objects/Guardian";
import { LightingBehavior } from "../particle-behaviors";

export class PlayingState extends LevelState {
  public enter(): void {
    super.enter();
    this.game.timer.start();
    this.game.particleManager.unfreeze();
    this.game.emitterManager.startAll();

    const currentMusic = this.game.soundManager.getCurrentMusic();
    if (currentMusic) {
      this.game.soundManager.playMusic(currentMusic);
    }
  }

  public exit(): void {
    super.exit();
  }

  protected onCollisionStart = (event: Event) => {
    super.onCollisionStart(event);
    const customEvent = event as CustomEvent;
    const { object1, object2, position1, position2 } = customEvent.detail;

    if (object1 instanceof Player || object2 instanceof Player) {
      this.game.soundManager.playSound("player-death");
      const player = (object1 instanceof Player ? object1 : object2) as Player;
      const collidedObject = (object1 instanceof Player ? object2 : object1) as
        | Particle
        | Guardian;
      const collisionPosition = player === object1 ? position2 : position1;
      this.game.stateMachine.transitionTo(
        new GameOverState(this.game, collidedObject, collisionPosition)
      );
      return;
    }

    if (object1 instanceof Guardian || object2 instanceof Guardian) {
      const other = object1 instanceof Guardian ? object2 : object1;
      if (other instanceof Particle) {
        const lightingBehavior = other.behaviorManager.findBehavior(
          (b): b is LightingBehavior => b instanceof LightingBehavior
        );
        if ((lightingBehavior as LightingBehavior)?.mode === "lightUp") {
          other.fillOpacity = 0.5;
        }
      }
    }
  };

  public update(deltaTime: number, time: number): void {
    super.update(deltaTime, time);
    this.game.emitterManager.update(deltaTime, time);

    // Update positions first
    this.game.player.update(this.game.mouse, deltaTime);
    this.game.guardians.forEach((guardian) =>
      guardian.update(deltaTime, this.game.time)
    );

    // Then check for collisions
    this.game.collisionManager.setDeltaTime(deltaTime);
    this.game.collisionManager.checkCollisions(
      this.game.particleManager.getParticles(),
      this.game.player,
      this.game.guardians,
      this.game.goal,
      3 // maxResolutionPasses
    );

    // Goal is reached! Level Complete!
    if (
      this.game.goal.update(
        this.game.ctx,
        this.game.player,
        deltaTime,
        this.game.time
      )
    ) {
      this.game.stateMachine.transitionTo(new LevelCompleteState(this.game));
      return;
    }
  }

  public draw(ctx: CanvasRenderingContext2D): void {
    super.draw(ctx);
    this.game.goal.draw(ctx);
    this.game.player.draw(ctx);
    this.game.guardians.forEach((g) => g.draw(ctx));
    this.game.uiManager.drawTimer(ctx);
  }
}

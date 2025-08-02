import { Game } from "../game";
import { LevelState } from "./LevelState";
import { MainMenuState } from "./MainMenuState";

export class LeaderboardState extends LevelState {
  constructor(game: Game) {
    super(game);
  }

  enter(): void {
    super.enter();
  }

  draw(ctx: CanvasRenderingContext2D): void {
    super.draw(ctx);
    this.game.animatedMainMenuManager.draw(ctx);
    this.game.uiManager.drawLeaderboard(ctx, this.getMockLeaderboard());
  }

  exit(): void {
    super.exit();
  }

  update(deltaTime: number, time: number): void {
    super.update(deltaTime, time);
    this.game.animatedMainMenuManager.update(deltaTime, time);
    this.game.collisionManager.checkCollisions(
      this.game.particleManager.getParticles()
    );
  }

  handleInput(event: KeyboardEvent | MouseEvent) {
    if (
      event instanceof KeyboardEvent &&
      (event.key === "Escape" || event.key === "Enter" || event.key === " ")
    ) {
      this.game.soundManager.playSound("menu-select");
      this.game.stateMachine.transitionTo(new MainMenuState(this.game));
    }
  }

  private getMockLeaderboard() {
    return [
      { name: "Player 1", score: 1000 },
      { name: "Player 2", score: 900 },
      { name: "Player 3", score: 800 },
      { name: "Player 4", score: 700 },
      { name: "Player 5", score: 600 },
    ];
  }
}

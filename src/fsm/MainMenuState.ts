import { gameConfig } from "../config/game-config";
import { getLevels } from "../config/level-configs";
import { Game } from "../game";
import { LeaderboardState } from "./LeaderboardState";
import { LevelState } from "./LevelState";
import { ReadyToStartState } from "./ReadyToStartState";

export class MainMenuState extends LevelState {
  private options = ["Start Game", "Leaderboards"];
  private _selectedOption = 0;

  constructor(game: Game) {
    super(game);
  }

  private get selectedOption(): number {
    return this._selectedOption;
  }

  private set selectedOption(value: number) {
    if (this._selectedOption === value) return;
    this._selectedOption = value;
    this.game.soundManager.playSound("menu-select");
  }

  enter(): void {
    super.enter();
    this.game.soundManager.playMusic("level1");
    this.game.timer.reset();
    this.game.particleManager.unfreeze();

    // Only initialize the animated background if it's not already running
    if (this.game.emitterManager.getEmitters().length === 0) {
      this.game.particleManager.clearParticles();
      this.game.emitterManager.clear();
      const levels = getLevels(this.game);
      let levelConfig;
      if (gameConfig.useRandomLevelForMainMenu) {
        const randomIndex = Math.floor(Math.random() * levels.length);
        levelConfig = levels[randomIndex];
      } else {
        levelConfig = levels[0];
      }
      this.game.levelManager.loadEmitters(levelConfig);
      this.game.animatedMainMenuManager.setColorScheme(levelConfig.colorScheme);
      this.game.emitterManager.initialEmit();
    }
  }

  draw(ctx: CanvasRenderingContext2D): void {
    super.draw(ctx);
    const animatedGradient =
      this.game.animatedMainMenuManager.getAnimatedGradientFill(ctx);
    this.game.uiManager.drawMainMenu(
      ctx,
      this.options,
      this.selectedOption,
      animatedGradient
    );
  }

  exit(): void {
    super.exit();
  }

  update(deltaTime: number, time: number): void {
    super.update(deltaTime, time);
    this.game.emitterManager.update(deltaTime, time);
    this.game.collisionManager.checkCollisions(
      this.game.particleManager.getParticles()
    );
    this.game.animatedMainMenuManager.update(deltaTime, time);
  }

  handleInput(event: KeyboardEvent | MouseEvent) {
    if (event instanceof KeyboardEvent) {
      if (event.key === "ArrowUp") {
        this.selectedOption =
          (this.selectedOption - 1 + this.options.length) % this.options.length;
      } else if (event.key === "ArrowDown") {
        this.selectedOption = (this.selectedOption + 1) % this.options.length;
      } else if (event.key === "Enter" || event.key === " ") {
        this.game.soundManager.playSound("menu-select");
        this.selectOption();
      }
    }
  }

  private selectOption() {
    const option = this.options[this.selectedOption];
    if (option === "Start Game") {
      this.game.stateMachine.transitionTo(new ReadyToStartState(this.game));
    } else if (option === "Leaderboards") {
      this.game.stateMachine.transitionTo(new LeaderboardState(this.game));
    }
  }
}

import { gameConfig } from "../config/game-config";
import { Game } from "../game";
import ThemeManager from "./ThemeManager";
import { MainMenuState } from "../fsm/MainMenuState";
import { PausedState } from "../fsm/PausedState";
import { PlayingState } from "../fsm/PlayingState";
import { ReadyToStartState } from "../fsm/ReadyToStartState";
import { getLevels } from "../config/level-configs";

export function setupEventListeners(game: Game) {
  // Updates mouse state
  addEventListener("mousemove", (event: MouseEvent) => {
    game.mouse.x = event.clientX;
    game.mouse.y = event.clientY;
  });

  // Resizing resets game
  addEventListener("resize", () => {
    game.canvas.width = innerWidth;
    game.canvas.height = innerHeight;
    const currentState = game.stateMachine.currentState;
    const levels = getLevels(game);
    const levelConfig = levels[game.levelManager.currentLevel];
    if (currentState instanceof MainMenuState) {
      game.levelManager.loadEmitters(levelConfig);
    } else {
      game.reset();
    }
  });

  function handleInput(event: MouseEvent | KeyboardEvent) {
    if (!game.soundManager.getStarted()) {
      game.initAudio();
    }
    const currentState = game.stateMachine.currentState;
    if (currentState) {
      currentState.handleInput(event);
    }
  }

  addEventListener("click", (event) => {
    const soundIconRect = gameConfig.ui.soundIcon;
    const clickX = event.clientX;
    const clickY = event.clientY;

    if (
      clickX > soundIconRect.x &&
      clickX < soundIconRect.x + soundIconRect.width &&
      clickY > soundIconRect.y &&
      clickY < soundIconRect.y + soundIconRect.height
    ) {
      if (!game.soundManager.getStarted()) {
        game.initAudio();
      }
      game.soundManager.toggleMute();
      const state = game.stateMachine.currentState;
      if (
        state instanceof MainMenuState ||
        state instanceof ReadyToStartState
      ) {
        game.soundManager.playMusic("level1");
      }
      return;
    }

    const themeIconRect = gameConfig.ui.themeIcon;
    if (
      clickX > themeIconRect.x &&
      clickX < themeIconRect.x + themeIconRect.width &&
      clickY > themeIconRect.y &&
      clickY < themeIconRect.y + themeIconRect.height
    ) {
      ThemeManager.toggleTheme();
      return;
    }

    handleInput(event);
  });
  addEventListener("keydown", (event) => {
    if (event.key === "m") {
      game.soundManager.toggleMute();
      return;
    }

    const currentState = game.stateMachine.currentState;

    if (event.key === "Escape") {
      if (currentState instanceof PausedState) {
        // Let the PausedState handle the escape key
      } else if (currentState instanceof PlayingState) {
        game.soundManager.playSound("menu-select");
        game.pause();
        return;
      }
    }

    handleInput(event);
  });

  /**
   * Right click event.
   * Resets the game.
   */
  addEventListener("contextmenu", (event: MouseEvent) => {
    event.preventDefault();
    handleInput(event);
  });

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      if (game.stateMachine.currentState instanceof PlayingState) {
        game.pause();
      } else {
        game.freeze();
      }
    } else {
      if (game.isFrozen) {
        game.unfreeze();
      }
    }
  });
}

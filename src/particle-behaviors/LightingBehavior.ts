import { IGameObject } from "../game-objects/types";
import { IBehavior } from "../managers/BehaviorManager";
import { Vector2 } from "../game-objects/Vector2";
import ThemeManager, { Theme } from "../managers/ThemeManager";
import { gameConfig } from "../config/game-config";

export type LightingBehaviorMode = "none" | "lightUp";

export class LightingBehavior implements IBehavior<IGameObject> {
  mode: LightingBehaviorMode;
  private fadeSpeed: number = 0;
  private collisionOpacity: number = 0;

  constructor(mode: LightingBehaviorMode = "lightUp") {
    this.mode = mode;
    this.updateTheme(ThemeManager.getCurrentTheme());
    ThemeManager.subscribe(this.updateTheme);
  }

  private updateTheme = (theme: Theme) => {
    const particleConfig = gameConfig.theme[theme].particle;
    this.fadeSpeed = particleConfig.fadeSpeed;
    this.collisionOpacity = particleConfig.collisionOpacity;
  };

  update(gameObject: IGameObject, deltaTime: number): void {
    if (
      !gameObject.isLit ||
      typeof gameObject.fillOpacity !== "number" ||
      typeof gameObject.initialFillOpacity !== "number"
    ) {
      return;
    }

    gameObject.fillOpacity *= this.fadeSpeed;

    const isFaded =
      this.fadeSpeed > 1
        ? gameObject.fillOpacity >= gameObject.initialFillOpacity
        : gameObject.fillOpacity <= gameObject.initialFillOpacity;

    if (isFaded) {
      gameObject.fillOpacity = gameObject.initialFillOpacity;
      gameObject.isLit = false;
    }
  }

  handleCollision(
    gameObject: IGameObject,
    other: IGameObject,
    position: Vector2,
    otherPosition: Vector2
  ) {
    if (this.mode === "lightUp") {
      gameObject.isLit = true;
      other.isLit = true;
      gameObject.fillOpacity = this.collisionOpacity;
      other.fillOpacity = this.collisionOpacity;
    }
  }
}

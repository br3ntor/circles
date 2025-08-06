import { IGameObject } from "../game-objects/types";
import { IBehavior } from "../managers/BehaviorManager";
import { Vector2 } from "../game-objects/Vector2";

export type LightingBehaviorMode = "none" | "lightUp";

export class LightingBehavior implements IBehavior<IGameObject> {
  mode: LightingBehaviorMode;
  fadeSpeed: number;

  constructor(
    mode: LightingBehaviorMode = "lightUp",
    fadeSpeed: number = 0.95
  ) {
    this.mode = mode;
    this.fadeSpeed = fadeSpeed;
  }

  update(gameObject: IGameObject, deltaTime: number): void {
    if (
      gameObject.isLit &&
      typeof gameObject.fillOpacity === "number" &&
      typeof gameObject.initialFillOpacity === "number"
    ) {
      gameObject.fillOpacity *= this.fadeSpeed;
      if (gameObject.fillOpacity <= gameObject.initialFillOpacity) {
        gameObject.fillOpacity = gameObject.initialFillOpacity;
        gameObject.isLit = false;
      }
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
      gameObject.fillOpacity = 0.8;
      other.fillOpacity = 0.8;
    }
  }
}

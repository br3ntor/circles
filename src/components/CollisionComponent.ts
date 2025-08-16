export type CollisionMode = "resolve" | "repel" | "none";

export class CollisionComponent {
  public mode: CollisionMode;

  constructor(mode: CollisionMode = "resolve") {
    this.mode = mode;
  }
}

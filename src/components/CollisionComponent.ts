export type CollisionMode = "resolve" | "repel" | "none";

export class CollisionComponent {
  static get name() { return "CollisionComponent"; }
  public mode: CollisionMode;

  constructor(mode: CollisionMode = "resolve") {
    this.mode = mode;
  }
}

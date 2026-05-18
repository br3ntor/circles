/**
 * A tag component to identify an entity as a goal.
 */
export class GoalComponent {
  static get name() { return "GoalComponent"; }
  public isReached: boolean;

  constructor() {
    this.isReached = false;
  }
}

export class LifetimeComponent {
  static get name() { return "LifetimeComponent"; }
  constructor(public duration: number, public remaining: number = duration) {}
}

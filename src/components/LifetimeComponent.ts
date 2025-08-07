export class LifetimeComponent {
  constructor(public duration: number, public remaining: number = duration) {}
}

export class TimerComponent {
  static get name() { return "TimerComponent"; }
  constructor(
    public duration: number,
    public remaining: number = duration,
    public onComplete: () => void
  ) {}
}

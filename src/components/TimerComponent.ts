export class TimerComponent {
  constructor(
    public duration: number,
    public remaining: number = duration,
    public onComplete: () => void
  ) {}
}

export class PatternComponent {
  static get name() { return "PatternComponent"; }
  constructor(
    public particleType: string,
    public particleCount: number,
    public patternType: string // e.g., 'burst', 'spiral'
  ) {}
}

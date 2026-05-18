export class ClickableComponent {
  static get name() { return "ClickableComponent"; }
  constructor(public onClick: () => void) {}
}

export class ClickableComponent {
  public isHovered = false;

  constructor(
    public onClick: () => void,
    public onMouseEnter?: () => void,
    public onMouseLeave?: () => void
  ) {}
}

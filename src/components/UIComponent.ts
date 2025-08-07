export class UIComponent {
  public isSelected = false;
  public onClickAction?: () => void;

  constructor(onClickAction?: () => void) {
    this.onClickAction = onClickAction;
  }
}

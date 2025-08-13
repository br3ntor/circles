export class MouseMoveEvent {
  constructor(public x: number, public y: number) {}
}

export class ClickEvent {
  constructor(public x: number, public y: number) {}
}

export class KeyDownEvent {
  constructor(public key: string) {}
}

export class RightClickEvent {
  constructor(public x: number, public y: number) {}
}

export class VisibilityChangeEvent {
  constructor(public isVisible: boolean) {}
}

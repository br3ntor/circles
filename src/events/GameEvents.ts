export class ChangeStateEvent {
  constructor(public newState: string, public params?: unknown) {}
}

export class PauseGameEvent {}

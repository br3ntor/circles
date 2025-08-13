export class PlaySoundEvent {
  constructor(public name: string, public loop = false) {}
}

export class PlayMusicEvent {
  constructor(public name: string) {}
}

export class StopMusicEvent {}

export class PauseMusicEvent {}

export class ResumeMusicEvent {}

export class StopAllSoundsEvent {}

export class MuteStateChangedEvent {
  constructor(public isMuted: boolean) {}
}

export class ToggleMuteEvent {}

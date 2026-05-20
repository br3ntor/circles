export class PlaySoundEvent {
  constructor(public name: string, public loop = false) {}
}

export class PlayMusicEvent {
  constructor(public name: string) {}
}

export class MuteStateChangedEvent {
  constructor(public isMuted: boolean) {}
}

export interface PlaySoundEvent {
  name: string;
  loop?: boolean;
}

export class PlayMusicEvent {
  constructor(public name: string) {}
}

export class MuteStateChangedEvent {
  constructor(public isMuted: boolean) {}
}

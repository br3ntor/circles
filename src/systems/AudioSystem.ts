import { EventBus } from "./EventBus";
import {
  MuteStateChangedEvent,
  PlayMusicEvent,
  PlaySoundEvent,
} from "../events/AudioEvents";
import { KeyDownEvent } from "../events/InputEvents";

export class AudioSystem {
  private audioContext: AudioContext;
  private soundBuffers: Map<string, AudioBuffer> = new Map();
  private playingSources: Map<string, AudioBufferSourceNode[]> = new Map();
  private gainNode: GainNode;
  private isMuted = true;
  private isStarted = false;
  private currentMusic: string | null = null;
  private pausedMusic: string | null = null;

  constructor(private eventBus: EventBus) {
    this.audioContext = new (window.AudioContext ||
      (window as any).webkitAudioContext)();
    this.gainNode = this.audioContext.createGain();
    this.gainNode.connect(this.audioContext.destination);
    this.gainNode.gain.value = this.isMuted ? 0 : 1;

    this.eventBus.subscribe("playSound", (event: PlaySoundEvent) =>
      this.playSound(event.name, event.loop)
    );
    this.eventBus.subscribe("playMusic", (event: PlayMusicEvent) =>
      this.playMusic(event.name)
    );
    this.eventBus.subscribe("stopMusic", () => this.stopMusic());
    this.eventBus.subscribe("pauseMusic", () => this.pauseMusic());
    this.eventBus.subscribe("resumeMusic", () => this.resumeMusic());
    this.eventBus.subscribe("stopAllSounds", () => this.stopAllSounds());
    this.eventBus.subscribe("keyDown", (event: KeyDownEvent) => {
      if (event.key === "m") {
        this.toggleMute();
      }
    });
    this.eventBus.subscribe("toggleMute", () => this.toggleMute());
  }

  public resumeAudioContext(): void {
    if (this.audioContext.state === "suspended") {
      this.audioContext.resume();
    }
    this.isStarted = true;
  }

  public async loadSound(name: string, url: string): Promise<void> {
    if (this.soundBuffers.has(name)) {
      return;
    }
    try {
      const response = await fetch(url);
      const arrayBuffer = await response.arrayBuffer();
      const audioBuffer = await this.audioContext.decodeAudioData(arrayBuffer);
      this.soundBuffers.set(name, audioBuffer);
    } catch (error) {
      console.error(`Failed to load sound: ${name}`, error);
    }
  }

  private playSound(name: string, loop = false): void {
    if (!this.isStarted || this.isMuted) return;
    const audioBuffer = this.soundBuffers.get(name);
    if (!audioBuffer) {
      console.warn(`Sound not found: ${name}`);
      return;
    }

    const source = this.audioContext.createBufferSource();
    source.buffer = audioBuffer;
    source.loop = loop;
    source.connect(this.gainNode);
    source.start(0);

    if (!this.playingSources.has(name)) {
      this.playingSources.set(name, []);
    }
    this.playingSources.get(name)!.push(source);

    source.onended = () => {
      const sources = this.playingSources.get(name);
      if (sources) {
        const index = sources.indexOf(source);
        if (index > -1) {
          sources.splice(index, 1);
        }
      }
    };
  }

  private playMusic(name: string): void {
    if (this.currentMusic === name && this.isPlaying(name)) {
      return;
    }

    this.stopMusic();
    this.playSound(name, true);
    this.currentMusic = name;
  }

  private stopMusic(): void {
    if (this.currentMusic) {
      this.stopSound(this.currentMusic);
      this.currentMusic = null;
    }
  }

  public pauseMusic(): void {
    if (this.currentMusic) {
      this.pausedMusic = this.currentMusic;
      this.stopMusic();
    }
  }

  public resumeMusic(): void {
    if (this.pausedMusic) {
      this.playMusic(this.pausedMusic);
      this.pausedMusic = null;
    }
  }

  private stopSound(name: string): void {
    const sources = this.playingSources.get(name);
    if (sources) {
      sources.forEach((source: AudioBufferSourceNode) => source.stop());
      this.playingSources.set(name, []);
    }
  }

  private stopAllSounds(): void {
    for (const sources of this.playingSources.values()) {
      sources.forEach((source: AudioBufferSourceNode) => source.stop());
    }
    this.playingSources.clear();
    this.stopMusic();
  }

  private toggleMute(): void {
    this.resumeAudioContext();
    this.isMuted = !this.isMuted;
    this.gainNode.gain.value = this.isMuted ? 0 : 1;
    this.eventBus.publish(
      "muteStateChanged",
      new MuteStateChangedEvent(this.isMuted)
    );
    if (!this.isMuted && this.currentMusic) {
      this.playMusic(this.currentMusic);
    }
  }

  public getMuted(): boolean {
    return this.isMuted;
  }

  public mute(): void {
    this.gainNode.gain.value = 0;
  }

  public unmute(): void {
    if (!this.isMuted) {
      this.gainNode.gain.value = 1;
    }
  }

  private isPlaying(name: string): boolean {
    const sources = this.playingSources.get(name);
    return !!sources && sources.length > 0;
  }
}

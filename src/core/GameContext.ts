import { EventBus } from "./EventBus";
import { EntityManager } from "../managers/EntityManager";
import { AssetManager } from "../managers/AssetManager";
import { AudioSystem } from "../systems/AudioSystem";
import { ThemeSystem } from "../systems/ThemeSystem";
import { ScoreSystem } from "../systems/ScoreSystem";
export interface IGameContext {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  entityManager: EntityManager;
  eventBus: EventBus;
  assetManager: AssetManager;
  audioSystem: AudioSystem;
  themeSystem: ThemeSystem;
  scoreSystem: ScoreSystem;
}

export class GameContext implements IGameContext {
  public canvas: HTMLCanvasElement;
  public ctx: CanvasRenderingContext2D;
  public entityManager: EntityManager;
  public eventBus: EventBus;
  public assetManager: AssetManager;
  public audioSystem: AudioSystem;
  public themeSystem: ThemeSystem;
  public scoreSystem: ScoreSystem;

  constructor(
    canvas: HTMLCanvasElement,
    entityManager: EntityManager,
    eventBus: EventBus,
    assetManager: AssetManager,
    audioSystem: AudioSystem,
    themeSystem: ThemeSystem,
    scoreSystem: ScoreSystem
  ) {
    this.canvas = canvas;
    this.ctx = this.canvas.getContext("2d")!;
    this.entityManager = entityManager;
    this.eventBus = eventBus;
    this.assetManager = assetManager;
    this.audioSystem = audioSystem;
    this.themeSystem = themeSystem;
    this.scoreSystem = scoreSystem;
  }
}

import { EventBus } from "./EventBus";
import { EntityManager } from "../managers/EntityManager";
import { AssetManager } from "../managers/AssetManager";
import { AudioSystem } from "../systems/AudioSystem";
import { ThemeSystem } from "../systems/ThemeSystem";
import { ScoreSystem } from "../systems/ScoreSystem";
import { LevelSetupSystem } from "../systems/LevelSetupSystem";
import { GameOverSystem } from "../systems/GameOverSystem";
import { TimerSystem } from "../systems/TimerSystem";

export interface IGameContext {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  entityManager: EntityManager;
  eventBus: EventBus;
  assetManager: AssetManager;
  audioSystem: AudioSystem;
  themeSystem: ThemeSystem;
  scoreSystem: ScoreSystem;
  levelSetupSystem: LevelSetupSystem;
  gameOverSystem: GameOverSystem;
  timerSystem: TimerSystem;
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
  public levelSetupSystem: LevelSetupSystem;
  public gameOverSystem: GameOverSystem;
  public timerSystem: TimerSystem;

  constructor(
    canvas: HTMLCanvasElement,
    entityManager: EntityManager,
    eventBus: EventBus,
    assetManager: AssetManager,
    audioSystem: AudioSystem,
    themeSystem: ThemeSystem,
    scoreSystem: ScoreSystem,
    levelSetupSystem: LevelSetupSystem,
    gameOverSystem: GameOverSystem,
    timerSystem: TimerSystem
  ) {
    this.canvas = canvas;
    this.ctx = this.canvas.getContext("2d")!;
    this.entityManager = entityManager;
    this.eventBus = eventBus;
    this.assetManager = assetManager;
    this.audioSystem = audioSystem;
    this.themeSystem = themeSystem;
    this.scoreSystem = scoreSystem;
    this.levelSetupSystem = levelSetupSystem;
    this.gameOverSystem = gameOverSystem;
    this.timerSystem = timerSystem;
  }
}

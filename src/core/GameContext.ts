import { EventBus } from "./EventBus";
import { EntityManager } from "../managers/EntityManager";
import { AssetManager } from "../managers/AssetManager";
import { AudioManager } from "../systems/AudioManager";
import { ThemeManager } from "../systems/ThemeManager";
import { ScoreCalculator } from "../systems/ScoreCalculator";
import { LevelManager } from "../managers/LevelManager";
import { GameStateManager } from "./GameStateManager";

export interface IGameContext {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  entityManager: EntityManager;
  eventBus: EventBus;
  assetManager: AssetManager;
  audioSystem: AudioManager;
  themeSystem: ThemeManager;
  scoreSystem: ScoreCalculator;
  levelManager: LevelManager;
  gameStateManager: GameStateManager;
}

export class GameContext implements IGameContext {
  public canvas: HTMLCanvasElement;
  public ctx: CanvasRenderingContext2D;
  public entityManager: EntityManager;
  public eventBus: EventBus;
  public assetManager: AssetManager;
  public audioSystem: AudioManager;
  public themeSystem: ThemeManager;
  public scoreSystem: ScoreCalculator;
  public levelManager!: LevelManager;
  public gameStateManager: GameStateManager;

  constructor(
    canvas: HTMLCanvasElement,
    entityManager: EntityManager,
    eventBus: EventBus,
    assetManager: AssetManager,
    audioSystem: AudioManager,
    themeSystem: ThemeManager,
    scoreSystem: ScoreCalculator,
    gameStateManager: GameStateManager
  ) {
    this.canvas = canvas;
    this.ctx = this.canvas.getContext("2d")!;
    this.entityManager = entityManager;
    this.eventBus = eventBus;
    this.assetManager = assetManager;
    this.audioSystem = audioSystem;
    this.themeSystem = themeSystem;
    this.scoreSystem = scoreSystem;
    this.gameStateManager = gameStateManager;
  }
}

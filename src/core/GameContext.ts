import { EventBus } from "./EventBus";
import { EntityManager } from "../managers/EntityManager";
import { AssetManager } from "../managers/AssetManager";
import { AudioManager } from "../managers/AudioManager";
import { ThemeManager } from "../managers/ThemeManager";
import { ScoreCalculator } from "../lib/ScoreCalculator";
import { LevelManager } from "../managers/LevelManager";
import { GameStateManager } from "./GameStateManager";

export interface IGameContext {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  entityManager: EntityManager;
  eventBus: EventBus;
  assetManager: AssetManager;
  audioManager: AudioManager;
  themeManager: ThemeManager;
  scoreCalculator: ScoreCalculator;
  levelManager: LevelManager;
  gameStateManager: GameStateManager;
}

export class GameContext implements IGameContext {
  public canvas: HTMLCanvasElement;
  public ctx: CanvasRenderingContext2D;
  public entityManager: EntityManager;
  public eventBus: EventBus;
  public assetManager: AssetManager;
  public audioManager: AudioManager;
  public themeManager: ThemeManager;
  public scoreCalculator: ScoreCalculator;
  public levelManager!: LevelManager;
  public gameStateManager: GameStateManager;

  constructor(
    canvas: HTMLCanvasElement,
    entityManager: EntityManager,
    eventBus: EventBus,
    assetManager: AssetManager,
    audioManager: AudioManager,
    themeManager: ThemeManager,
    scoreCalculator: ScoreCalculator,
    gameStateManager: GameStateManager
  ) {
    this.canvas = canvas;
    this.ctx = this.canvas.getContext("2d")!;
    this.entityManager = entityManager;
    this.eventBus = eventBus;
    this.assetManager = assetManager;
    this.audioManager = audioManager;
    this.themeManager = themeManager;
    this.scoreCalculator = scoreCalculator;
    this.gameStateManager = gameStateManager;
  }
}

import { GUI } from "lil-gui";
import { debugSettings } from "../config/debug-settings";
import Stats from "stats.js";

import { Game } from "../game";
import { ParticleEmitter } from "../particle-emitters/ParticleEmitter";

class DebugManager {
  private static instance: DebugManager;
  public gui: GUI;
  private stats: Stats;
  private game: Game;

  private constructor(game: Game) {
    this.game = game;
    this.gui = new GUI();
    this.stats = new Stats();
    document.body.appendChild(this.stats.dom);

    const visualFolder = this.gui.addFolder("Visuals");
    visualFolder
      .add(debugSettings, "showVelocityVectors")
      .name("Show Velocity Vectors");
    visualFolder
      .add(debugSettings, "showQuadtreeBounds")
      .name("Show Quadtree Bounds");

    const metricsFolder = this.gui.addFolder("Metrics");
    metricsFolder
      .add(debugSettings, "collisionPasses")
      .name("Collision Passes")
      .listen();
    metricsFolder
      .add(debugSettings, "particleCount")
      .name("Particle Count")
      .listen();

    this.setupEmitterControls();
  }

  private setupEmitterControls() {
    const emitterFolder = this.gui.addFolder("Emitters");
    const emitters = this.game.emitterManager.getEmitters();
    emitters.forEach((emitter, i) => {
      const folder = emitterFolder.addFolder(`Emitter ${i + 1}`);
      if (emitter instanceof ParticleEmitter) {
        folder.add(emitter, "emitRate", 1, 1000, 1).name("Emit Rate");
        folder.add(emitter, "particleLifetime", 0.1, 10, 0.1).name("Lifetime");
      }
    });
  }

  public static getInstance(game?: Game): DebugManager {
    if (!DebugManager.instance) {
      if (!game) {
        throw new Error("Game instance must be provided on first call");
      }
      DebugManager.instance = new DebugManager(game);
    }
    return DebugManager.instance;
  }

  public begin() {
    this.stats.begin();
  }

  public end() {
    this.stats.end();
  }
}

export default DebugManager;

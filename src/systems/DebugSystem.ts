import { GUI } from "lil-gui";
import Stats from "stats.js";
import { debugSettings } from "../config/debug-settings";
import { System } from "./System";
import { EntityManager } from "../core/EntityManager";
import { EventBus } from "../core/EventBus";
import { AssetManager } from "../managers/AssetManager";
import { SystemContext } from "../core/SystemContext";
import { PositionComponent } from "../components/core/PositionComponent";
import { VelocityComponent } from "../components/core/VelocityComponent";
import { CollisionSystem } from "./CollisionSystem";
import { EmitterComponent } from "../components/EmitterComponent";
import { LifetimeComponentConfig } from "../entity-factories/types";
import { Quadtree } from "../lib/Quadtree";

class DebugSystem extends System {
  private gui: GUI;
  private stats: Stats;
  private collisionSystem: CollisionSystem;

  constructor(
    manager: EntityManager,
    eventBus: EventBus,
    canvas: HTMLCanvasElement,
    assetManager: AssetManager,
    collisionSystem: CollisionSystem
  ) {
    super(manager, eventBus, canvas, assetManager);
    this.collisionSystem = collisionSystem;

    this.gui = new GUI();
    this.stats = new Stats();
    document.body.appendChild(this.stats.dom);
    this.stats.dom.style.position = "absolute";
    this.stats.dom.style.bottom = "0px";
    this.stats.dom.style.left = "0px";
    this.stats.dom.style.top = "auto";

    this.gui.close();

    const visualFolder = this.gui.addFolder("Visuals");
    visualFolder
      .add(debugSettings.debugSystem, "showVelocityVectors")
      .name("Show Velocity Vectors");
    visualFolder
      .add(debugSettings.debugSystem, "showQuadtreeBounds")
      .name("Show Quadtree Bounds");

    const metricsFolder = this.gui.addFolder("Metrics");
    metricsFolder
      .add(debugSettings.metrics, "collisionPasses")
      .name("Collision Passes")
      .listen();
    metricsFolder
      .add(debugSettings.metrics, "particleCount")
      .name("Particle Count")
      .listen();

    const collisionFolder = this.gui.addFolder("Collision System");
    collisionFolder
      .add(debugSettings.collisionSystem, "useQuadtree")
      .name("Use Quadtree");
    collisionFolder
      .add(debugSettings.collisionSystem, "useSeamlessWrapping")
      .name("Use Seamless Wrapping");
    collisionFolder
      .add(debugSettings.collisionSystem, "useMultipleResolutionPasses")
      .name("Use Multiple Resolution Passes");
    collisionFolder
      .add(debugSettings.collisionSystem, "useVelocityQuadtreeExpansion")
      .name("Use Velocity Quadtree Expansion");

    this.setupEmitterControls();
  }

  private setupEmitterControls() {
    const emitterFolder = this.gui.addFolder("Emitters");
    const emitters = this.entityManager.queryEntities(["EmitterComponent"]);
    emitters.forEach((emitter, i) => {
      const folder = emitterFolder.addFolder(`Emitter ${i + 1}`);
      const emitterComponent = this.entityManager.getComponent(
        emitter,
        "EmitterComponent"
      ) as EmitterComponent;

      if (emitterComponent) {
        folder
          .add(emitterComponent, "emissionRate", 1, 1000, 1)
          .name("Emit Rate");

        // Particle lifetime is a bit more complex, as it's on the particle entity config
        const lifetimeConfig = emitterComponent.particleEntity.components
          .LifetimeComponent as LifetimeComponentConfig;

        if (lifetimeConfig) {
          const lifetimeProxy = {
            duration: lifetimeConfig.duration,
          };
          folder
            .add(lifetimeProxy, "duration", 0.1, 10, 0.1)
            .name("Lifetime")
            .onChange((value: number) => {
              lifetimeConfig.duration = value;
            });
        }
      }
    });
  }

  update(context: SystemContext): void {
    this.stats.begin();
    // The main update logic will go here
  }

  draw(context: SystemContext): void {
    if (debugSettings.debugSystem.showVelocityVectors) {
      const entities = this.entityManager.queryEntities([
        "PositionComponent",
        "VelocityComponent",
      ]);
      for (const entity of entities) {
        const position = this.entityManager.getComponent(
          entity,
          "PositionComponent"
        ) as PositionComponent;
        const velocity = this.entityManager.getComponent(
          entity,
          "VelocityComponent"
        ) as VelocityComponent;

        if (position && velocity) {
          const { ctx } = context;
          ctx.save();
          ctx.beginPath();
          ctx.moveTo(position.position.x, position.position.y);
          ctx.lineTo(
            position.position.x + velocity.velocity.x,
            position.position.y + velocity.velocity.y
          );
          ctx.strokeStyle = "red";
          ctx.stroke();
          ctx.restore();
        }
      }
    }

    if (debugSettings.debugSystem.showQuadtreeBounds && this.collisionSystem) {
      const quadtree = this.collisionSystem.getQuadtree();
      if (quadtree) {
        this.renderQuadtreeBounds(context, quadtree);
      }
    }

    this.stats.end();
  }

  private renderQuadtreeBounds(
    context: SystemContext,
    quadtree: Quadtree<any>
  ): void {
    const { ctx } = context;
    const boundary = quadtree.getBoundary();

    ctx.save();
    ctx.strokeStyle = "rgba(255, 255, 255, 0.5)";
    ctx.strokeRect(boundary.x, boundary.y, boundary.width, boundary.height);
    ctx.restore();

    const children = quadtree.getChildren();
    for (const child of children) {
      this.renderQuadtreeBounds(context, child);
    }
  }
}

export default DebugSystem;

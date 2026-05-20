import { IGameContext } from "../core/GameContext";
import { System } from "../systems/System";
import { ALL_SYSTEMS } from "../systems";
import {
  CollisionSystem,
  DebugSystem,
  RenderSystem,
  UIRenderSystem,
  TransitionSystem,
  TimerSystem,
} from "../systems";

export class SystemManager {
  private context: IGameContext;
  public logicSystems: System[] = [];
  public renderSystems: System[] = [];
  public collisionSystem: CollisionSystem | undefined;
  public debugSystem: DebugSystem | undefined;
  public transitionSystem: TransitionSystem | undefined;
  public timerSystem: TimerSystem | undefined;

  constructor(context: IGameContext) {
    this.context = context;
    this.initSystems();
  }

  private initSystems() {
    for (const SystemClass of ALL_SYSTEMS) {
      let system;
      if (SystemClass.name === "UIRenderSystem") {
        system = new UIRenderSystem(this.context);
      } else if (SystemClass.name === "DebugSystem") {
        const collisionSystem = this.logicSystems.find(
          (s) => s instanceof CollisionSystem
        ) as CollisionSystem;
        system = new DebugSystem(this.context, collisionSystem);
      } else {
        // @ts-ignore
        system = new SystemClass(this.context);
      }

      if (!system) continue;

      if (system instanceof DebugSystem) {
        this.debugSystem = system;
      } else if (system instanceof TransitionSystem) {
        this.transitionSystem = system;
      } else if (system instanceof TimerSystem) {
        this.timerSystem = system;
      } else if (
        system instanceof RenderSystem ||
        system instanceof UIRenderSystem
      ) {
        this.renderSystems.push(system);
      } else {
        if (system instanceof CollisionSystem) {
          this.collisionSystem = system;
        }
        this.logicSystems.push(system);
      }
    }
  }

  public disposeAll(): void {
    for (const system of [
      ...this.logicSystems,
      ...this.renderSystems,
    ]) {
      system.dispose();
    }
    this.transitionSystem?.dispose();
    this.debugSystem?.dispose();
  }
}
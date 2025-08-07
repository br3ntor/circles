import { EntityManager } from "../systems/EntityManager";
import { EntityConfig } from "./types";
import { PositionComponent } from "../components/PositionComponent";
import { VelocityComponent } from "../components/VelocityComponent";
import { RenderComponent } from "../components/RenderComponent";
import { CollisionComponent } from "../components/CollisionComponent";
import { LifetimeComponent } from "../components/LifetimeComponent";
import { TimerComponent } from "../components/TimerComponent";
import { HealthComponent } from "../components/HealthComponent";
import { PlayerTagComponent } from "../components/PlayerTagComponent";
import { EnemyTagComponent } from "../components/EnemyTagComponent";
import { EmitterComponent } from "../components/EmitterComponent";
import { PatternComponent } from "../components/PatternComponent";
import { TriggerComponent } from "../components/TriggerComponent";
import { Vector2 } from "../lib/Vector2";

const componentMap = {
  PositionComponent,
  VelocityComponent,
  RenderComponent,
  CollisionComponent,
  LifetimeComponent,
  TimerComponent,
  HealthComponent,
  PlayerTagComponent,
  EnemyTagComponent,
  EmitterComponent,
  PatternComponent,
  TriggerComponent,
};

export function createEntity(
  entityManager: EntityManager,
  config: EntityConfig
): number {
  const entity = entityManager.createEntity();

  for (const componentName in config.components) {
    const componentConfig = config.components[componentName];
    const ComponentClass = (componentMap as any)[componentName];

    if (ComponentClass) {
      let component;
      // This is a bit of a hack, but it's the easiest way to handle the different component constructors
      if (
        componentName === "PositionComponent" ||
        componentName === "VelocityComponent"
      ) {
        component = new ComponentClass(
          new Vector2(componentConfig.x, componentConfig.y)
        );
      } else if (componentName === "TimerComponent") {
        component = new ComponentClass(
          componentConfig.duration,
          componentConfig.remaining,
          () => {}
        );
      } else {
        component = new ComponentClass(...Object.values(componentConfig));
      }
      entityManager.addComponent(entity, component);
    }
  }

  return entity;
}

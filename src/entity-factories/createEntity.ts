import { EntityManager } from "../systems/EntityManager";
import { EntityConfig } from "./types";
import { PositionComponent } from "../components/PositionComponent";
import { VelocityComponent } from "../components/VelocityComponent";
import { RenderComponent } from "../components/RenderComponent";
import { BehaviorComponent } from "../components/BehaviorComponent";
import { EmitterComponent } from "../components/EmitterComponent";
import { Vector2 } from "../lib/Vector2";
// Import other components as needed

export function createEntityFromConfig(
  entityManager: EntityManager,
  config: EntityConfig
): number {
  const entity = entityManager.createEntity();

  for (const componentName in config.components) {
    const componentConfig = config.components[componentName];
    let component;

    switch (componentName) {
      case "PositionComponent":
        component = new PositionComponent(
          new Vector2(componentConfig.x, componentConfig.y)
        );
        break;
      case "VelocityComponent":
        component = new VelocityComponent(
          new Vector2(componentConfig.x, componentConfig.y)
        );
        break;
      case "RenderComponent":
        component = new RenderComponent(
          componentConfig.color,
          componentConfig.radius
        );
        break;
      case "BehaviorComponent":
        component = new BehaviorComponent(componentConfig.behaviors);
        break;
      case "EmitterComponent":
        component = new EmitterComponent(
          componentConfig.emissionRate,
          componentConfig.particleOptions
        );
        break;
      // Add other component cases here
    }

    if (component) {
      entityManager.addComponent(entity, component);
    }
  }

  return entity;
}

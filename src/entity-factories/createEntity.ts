import { EntityManager } from "../systems/EntityManager";
import { EntityConfig, RenderComponentConfig } from "./types";
import { PositionComponent } from "../components/PositionComponent";
import { VelocityComponent } from "../components/VelocityComponent";
import { RenderComponent } from "../components/RenderComponent";
import { BehaviorComponent } from "../components/BehaviorComponent";
import { EmitterComponent } from "../components/EmitterComponent";
import { Vector2 } from "../lib/Vector2";
import { LifetimeComponent } from "../components/LifetimeComponent";
import {
  FollowMouseComponent,
  WallBounceComponent,
  WallSeamlessWrapComponent,
  WallWrapComponent,
} from "../components";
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
        if ("x" in componentConfig && "y" in componentConfig) {
          component = new PositionComponent(
            new Vector2(componentConfig.x, componentConfig.y)
          );
        }
        break;
      case "VelocityComponent":
        if ("velocity" in componentConfig) {
          const velocity =
            typeof componentConfig.velocity === "function"
              ? componentConfig.velocity()
              : componentConfig.velocity;
          component = new VelocityComponent(velocity);
        }
        break;
      case "RenderComponent":
        if ("color" in componentConfig && "radius" in componentConfig) {
          const color =
            typeof componentConfig.color === "function"
              ? componentConfig.color()
              : componentConfig.color;
          component = new RenderComponent({
            ...(componentConfig as RenderComponentConfig),
            color,
          });
        }
        break;
      case "BehaviorComponent":
        if ("behaviors" in componentConfig) {
          component = new BehaviorComponent(componentConfig.behaviors);
        }
        break;
      case "EmitterComponent":
        if (
          "emissionRate" in componentConfig &&
          "particleOptions" in componentConfig
        ) {
          component = new EmitterComponent(
            componentConfig.emissionRate,
            componentConfig.particleOptions
          );
        }
        break;
      case "LifetimeComponent":
        if ("duration" in componentConfig) {
          component = new LifetimeComponent(componentConfig.duration);
        }
        break;
      // Add other component cases here
      case "WallBounceComponent":
        component = new WallBounceComponent();
        break;
      case "WallWrapComponent":
        component = new WallWrapComponent();
        break;
      case "WallSeamlessWrapComponent":
        component = new WallSeamlessWrapComponent();
        break;
      case "FollowMouseComponent":
        component = new FollowMouseComponent();
        break;
    }

    if (component) {
      entityManager.addComponent(entity, component);
    }
  }

  return entity;
}

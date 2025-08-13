import { EntityManager } from "../core/EntityManager";
import { EntityConfig, RenderComponentConfig } from "./types";
import { PositionComponent, VelocityComponent } from "../components";
import { RenderComponent } from "../components/RenderComponent";
import { BehaviorComponent } from "../components/BehaviorComponent";
import { EmitterComponent } from "../components/EmitterComponent";
import { Vector2 } from "../lib/Vector2";
import { LifetimeComponent } from "../components/LifetimeComponent";
import {
  FollowMouseComponent,
  ImageComponent,
  WallBounceComponent,
  WallSeamlessWrapComponent,
  WallWrapComponent,
  ClickableComponent,
  BoundingBoxComponent,
  PlayerTagComponent,
  EnemyTagComponent,
} from "../components";
import { AssetManager } from "../managers/AssetManager";
// Import other components as needed

export function createEntityFromConfig(
  entityManager: EntityManager,
  assetManager: AssetManager,
  config: EntityConfig
): number {
  if (!config) {
    console.error(
      "createEntityFromConfig was called with an undefined config."
    );
    return -1; // Return an invalid entity ID
  }
  const entity = entityManager.createEntity();

  if (!config.components) {
    console.error(
      "createEntityFromConfig was called with a config that has no components.",
      config
    );
    return entity; // Return the entity without components
  }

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
      case "ImageComponent":
        if (
          "width" in componentConfig &&
          "height" in componentConfig &&
          "name" in componentConfig
        ) {
          const image = assetManager.getImage(componentConfig.name);
          if (image) {
            component = new ImageComponent(
              image,
              componentConfig.width,
              componentConfig.height,
              componentConfig.name,
              componentConfig.darkSrc,
              componentConfig.lightSrc
            );
          }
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
      case "ClickableComponent":
        if ("onClick" in componentConfig) {
          component = new ClickableComponent(componentConfig.onClick);
        }
        break;
      case "BoundingBoxComponent":
        if ("width" in componentConfig && "height" in componentConfig) {
          component = new BoundingBoxComponent(
            componentConfig.width,
            componentConfig.height
          );
        }
        break;
      case "PlayerTagComponent":
        component = new PlayerTagComponent();
        break;
      case "EnemyTagComponent":
        component = new EnemyTagComponent();
        break;
    }

    if (component) {
      entityManager.addComponent(entity, component);
    }
  }

  return entity;
}

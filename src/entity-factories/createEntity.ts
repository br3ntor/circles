import { EntityManager } from "../managers/EntityManager";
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
  ConstrainToBoundsComponent,
  ParticleComponent,
  CollisionComponent,
  CollisionMode,
  LightingComponent,
  GoalComponent,
} from "../components";
import { AssetManager } from "../managers/AssetManager";
import { LightingComponentConfig } from "./types";
// Import other components as needed

function resolveValue<T>(
  value: T | ((width: number, height: number) => T) | (() => T),
  width: number,
  height: number
): T {
  if (typeof value === "function") {
    // Check if the function expects arguments
    if (value.length > 0) {
      return (value as (width: number, height: number) => T)(width, height);
    } else {
      return (value as () => T)();
    }
  }
  return value;
}

export function createEntityFromConfig(
  entityManager: EntityManager,
  assetManager: AssetManager,
  config: EntityConfig,
  width: number,
  height: number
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
          const x = resolveValue(componentConfig.x, width, height);
          const y = resolveValue(componentConfig.y, width, height);
          component = new PositionComponent(new Vector2(x, y));
        }
        break;
      case "VelocityComponent":
        if ("velocity" in componentConfig) {
          const velocity = resolveValue(
            componentConfig.velocity,
            width,
            height
          );
          component = new VelocityComponent(velocity);
        }
        break;
      case "RenderComponent":
        if ("color" in componentConfig && "radius" in componentConfig) {
          const color = resolveValue(componentConfig.color, width, height);
          const radius = resolveValue(componentConfig.radius, width, height);
          component = new RenderComponent({
            ...(componentConfig as RenderComponentConfig),
            color,
            radius,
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
      case "ConstrainToBoundsComponent":
        component = new ConstrainToBoundsComponent();
        break;
      case "ParticleComponent":
        component = new ParticleComponent();
        break;
      case "CollisionComponent":
        if ("mode" in componentConfig) {
          component = new CollisionComponent(
            componentConfig.mode as CollisionMode
          );
        } else {
          component = new CollisionComponent();
        }
        break;
      case "LightingComponent":
        component = new LightingComponent(
          componentConfig as LightingComponentConfig
        );
        break;
      case "GoalComponent":
        component = new GoalComponent();
        break;
    }

    if (component) {
      entityManager.addComponent(entity, component);
    }
  }

  return entity;
}

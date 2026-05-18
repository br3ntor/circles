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
  AnimatedGradientComponent,
  CollisionIndicatorComponent,
  FadeComponent,
  FrozenComponent,
  GuardianComponent,
  GuardianConvergeComponent,
  HealthComponent,
  PatternComponent,
  PersistentUIComponent,
  SeekBehaviorComponent,
  TextComponent,
  TimerComponent,
  TriggerComponent,
  UIComponent,
  WanderBehaviorComponent,
} from "../components";
import { WallComponent } from "../components/wall/WallComponent";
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
      case "AnimatedGradientComponent": {
        const config = componentConfig as {
          colorSchemeName?: string;
          gradientSpeed?: number;
          colorDensity?: number;
        };
        component = new AnimatedGradientComponent(
          (config.colorSchemeName ?? "cosmic") as any,
          config.gradientSpeed ?? 0.05,
          config.colorDensity ?? 4
        );
        break;
      }
      case "CollisionIndicatorComponent":
        component = new CollisionIndicatorComponent();
        break;
      case "FadeComponent":
        if (
          "duration" in componentConfig &&
          "fadeDirection" in componentConfig
        ) {
          const config = componentConfig as {
            duration: number;
            fadeDirection: "in" | "out";
            onComplete?: () => void;
            persist?: boolean;
          };
          component = new FadeComponent(
            config.duration,
            config.fadeDirection,
            config.onComplete,
            config.persist ?? false
          );
        }
        break;
      case "FrozenComponent":
        component = new FrozenComponent();
        break;
      case "GuardianComponent":
        if (
          "goalId" in componentConfig &&
          "distance" in componentConfig &&
          "angle" in componentConfig &&
          "speed" in componentConfig
        ) {
          const config = componentConfig as {
            goalId: number;
            distance: number;
            angle: number;
            speed: number;
          };
          component = new GuardianComponent(
            config.goalId,
            config.distance,
            config.angle,
            config.speed
          );
        }
        break;
      case "GuardianConvergeComponent":
        component = new GuardianConvergeComponent();
        break;
      case "HealthComponent":
        if ("health" in componentConfig) {
          const config = componentConfig as { health: number };
          component = new HealthComponent(config.health);
        }
        break;
      case "PatternComponent":
        if (
          "particleType" in componentConfig &&
          "particleCount" in componentConfig &&
          "patternType" in componentConfig
        ) {
          const config = componentConfig as {
            particleType: string;
            particleCount: number;
            patternType: string;
          };
          component = new PatternComponent(
            config.particleType,
            config.particleCount,
            config.patternType
          );
        }
        break;
      case "PersistentUIComponent":
        component = new PersistentUIComponent();
        break;
      case "SeekBehaviorComponent":
        if ("targetId" in componentConfig) {
          const config = componentConfig as { targetId: number };
          component = new SeekBehaviorComponent(config.targetId);
        }
        break;
      case "TextComponent":
        if (
          "text" in componentConfig &&
          "font" in componentConfig &&
          "color" in componentConfig
        ) {
          const config = componentConfig as {
            text: string;
            font: string;
            color: string | CanvasGradient;
            alignment?: "left" | "center" | "right";
            shadowColor?: string;
            shadowBlur?: number;
            shadowOffsetX?: number;
            shadowOffsetY?: number;
          };
          component = new TextComponent(
            config.text,
            config.font,
            config.color,
            config.alignment ?? "center",
            config.shadowColor,
            config.shadowBlur,
            config.shadowOffsetX,
            config.shadowOffsetY
          );
        }
        break;
      case "TimerComponent":
        if ("duration" in componentConfig && "onComplete" in componentConfig) {
          const config = componentConfig as {
            duration: number;
            remaining?: number;
            onComplete: () => void;
          };
          component = new TimerComponent(
            config.duration,
            config.remaining ?? config.duration,
            config.onComplete
          );
        }
        break;
      case "TriggerComponent":
        component = new TriggerComponent();
        break;
      case "UIComponent":
        component = new UIComponent();
        break;
      case "WanderBehaviorComponent": {
        const config = componentConfig as {
          wanderAngle?: number;
          wanderRandomness?: number;
          wanderRate?: number;
        };
        component = new WanderBehaviorComponent(
          config.wanderAngle ?? 0,
          config.wanderRandomness ?? 0.5,
          config.wanderRate ?? 0.1
        );
        break;
      }
      case "WallComponent":
        component = new WallComponent();
        break;
    }

    if (component) {
      entityManager.addComponent(entity, component);
    }
  }

  return entity;
}

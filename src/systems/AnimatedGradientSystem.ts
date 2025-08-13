import { AssetManager } from "../managers/AssetManager";
import { EntityManager } from "../core/EntityManager";
import { AnimatedGradientComponent } from "../components/AnimatedGradientComponent";
import { TextComponent } from "../components/TextComponent";
import { getColorScheme } from "../config/color-schemes";
import { System } from "./System";
import { SystemContext } from "../core/SystemContext";
import { EventBus } from "../core/EventBus";

export class AnimatedGradientSystem extends System {
  constructor(
    entityManager: EntityManager,
    eventBus: EventBus,
    canvas: HTMLCanvasElement,
    assetManager: AssetManager
  ) {
    super(entityManager, eventBus, canvas, assetManager);
  }

  public update(context: SystemContext): void {
    const { deltaTime } = context;
    const entities = this.entityManager.queryEntities([
      "AnimatedGradientComponent",
      "TextComponent",
    ]);

    for (const entity of entities) {
      const animatedGradient =
        this.entityManager.getComponent<AnimatedGradientComponent>(
          entity,
          "AnimatedGradientComponent"
        );
      const text = this.entityManager.getComponent<TextComponent>(
        entity,
        "TextComponent"
      );

      if (animatedGradient && text) {
        // Initialize colors if they haven't been set yet
        if (animatedGradient.colors.length === 0) {
          const scheme = getColorScheme(animatedGradient.colorSchemeName);
          const repeatedScheme = Array(animatedGradient.colorDensity)
            .fill(scheme)
            .flat();
          animatedGradient.colors = [...repeatedScheme, scheme[0]];
        }

        animatedGradient.gradientAnimationTime +=
          animatedGradient.gradientSpeed * deltaTime;

        const canvas = this.canvas;
        const ctx = canvas.getContext("2d");
        if (!ctx) continue;

        const gradient = ctx.createLinearGradient(
          0,
          canvas.height / 2 - 200,
          canvas.width,
          canvas.height / 2
        );

        const offset = animatedGradient.gradientAnimationTime % 1;
        const numColors = animatedGradient.colors.length;
        const stops: { position: number; color: string }[] = [];

        for (let i = 0; i < numColors; i++) {
          const position = (i / (numColors - 1) + offset) % 1;
          stops.push({ position, color: animatedGradient.colors[i] });
        }

        stops.sort((a, b) => a.position - b.position);

        for (const stop of stops) {
          gradient.addColorStop(stop.position, stop.color);
        }

        text.color = gradient;
      }
    }
  }
}

import { EntityManager } from "../core/EntityManager";
import {
  PositionComponent,
  TextComponent,
  ImageComponent,
  RenderComponent,
} from "../components";
import { FadeComponent } from "../components/FadeComponent";
import { EventBus } from "../core/EventBus";
import { ThemeSystem } from "./ThemeSystem";
import { ThemeChangedEvent } from "../events/ThemeEvents";
import { MuteStateChangedEvent } from "../events/AudioEvents";
import { AudioSystem } from "./AudioSystem";
import { AssetManager } from "../managers/AssetManager";
import { System } from "./System";
import { SystemContext } from "../core/SystemContext";

export class UIRenderSystem extends System {
  private themeSystem: ThemeSystem;
  private audioSystem: AudioSystem;

  constructor(
    entityManager: EntityManager,
    eventBus: EventBus,
    canvas: HTMLCanvasElement,
    audioSystem: AudioSystem,
    assetManager: AssetManager
  ) {
    super(entityManager, eventBus, canvas, assetManager);
    this.audioSystem = audioSystem;
    this.themeSystem = ThemeSystem.getInstance();
    this.eventBus.subscribe("themeChanged", this.handleThemeChange.bind(this));
    this.eventBus.subscribe(
      "muteStateChanged",
      this.handleMuteStateChanged.bind(this)
    );
    this.handleThemeChange(
      new ThemeChangedEvent(this.themeSystem.getThemeColors())
    );
  }

  private updateSoundIcon(isMuted: boolean): void {
    const theme = this.themeSystem.getCurrentTheme();
    const entities = this.entityManager.queryEntities(["ImageComponent"]);

    for (const entity of entities) {
      const imageComponent = this.entityManager.getComponent<ImageComponent>(
        entity,
        "ImageComponent"
      );

      if (imageComponent && imageComponent.name === "sound-icon") {
        const iconName = `sound-${isMuted ? "off" : "on"}-${theme}`;
        const image = this.assetManager.getImage(iconName);
        if (image) {
          imageComponent.image = image;
        }
      }
    }
  }

  private handleMuteStateChanged(event: MuteStateChangedEvent): void {
    this.updateSoundIcon(event.isMuted);
  }

  private handleThemeChange(event: ThemeChangedEvent): void {
    const theme = this.themeSystem.getCurrentTheme();
    const entities = this.entityManager.queryEntities(["ImageComponent"]);

    for (const entity of entities) {
      const imageComponent = this.entityManager.getComponent<ImageComponent>(
        entity,
        "ImageComponent"
      );
      if (imageComponent) {
        if (imageComponent.name === "sound-icon") {
          this.updateSoundIcon(this.audioSystem.getMuted());
        } else if (imageComponent.name === "theme-icon") {
          const iconName = `theme-${theme}`;
          const image = this.assetManager.getImage(iconName);
          if (image) {
            imageComponent.image = image;
          }
        }
      }
    }
  }

  public draw(context: SystemContext): void {
    this.renderCollisionIndicator(context);
    this.renderFadeEffect(context);
    this.renderTextElements(context);
    this.renderImageElements(context);
  }

  private renderTextElements(context: SystemContext): void {
    const { ctx } = context;
    const entities = this.entityManager.queryEntities([
      "PositionComponent",
      "TextComponent",
    ]);

    for (const entity of entities) {
      const positionComponent =
        this.entityManager.getComponent<PositionComponent>(
          entity,
          "PositionComponent"
        );
      const textComponent = this.entityManager.getComponent<TextComponent>(
        entity,
        "TextComponent"
      );

      if (positionComponent && textComponent) {
        const isHovered = this.entityManager.hasComponent(
          entity,
          "HoveredComponent"
        );

        ctx.save();
        ctx.fillStyle = isHovered ? "yellow" : textComponent.color;
        ctx.font = textComponent.font;
        ctx.textAlign = textComponent.alignment;

        if (isHovered) {
          ctx.shadowColor = "rgba(255, 255, 0, 0.7)";
          ctx.shadowBlur = 10;
          ctx.shadowOffsetX = 0;
          ctx.shadowOffsetY = 0;
        } else {
          if (textComponent.shadowColor) {
            ctx.shadowColor = textComponent.shadowColor;
          }
          if (textComponent.shadowBlur) {
            ctx.shadowBlur = textComponent.shadowBlur;
          }
          if (textComponent.shadowOffsetX) {
            ctx.shadowOffsetX = textComponent.shadowOffsetX;
          }
          if (textComponent.shadowOffsetY) {
            ctx.shadowOffsetY = textComponent.shadowOffsetY;
          }
        }

        ctx.textBaseline = "middle";
        ctx.fillText(
          textComponent.text,
          positionComponent.position.x,
          positionComponent.position.y
        );
        ctx.restore();
      }
    }
  }

  private renderImageElements(context: SystemContext): void {
    const { ctx } = context;
    const entities = this.entityManager.queryEntities([
      "PositionComponent",
      "ImageComponent",
    ]);

    for (const entity of entities) {
      const positionComponent =
        this.entityManager.getComponent<PositionComponent>(
          entity,
          "PositionComponent"
        );
      const imageComponent = this.entityManager.getComponent<ImageComponent>(
        entity,
        "ImageComponent"
      );
      if (positionComponent && imageComponent) {
        ctx.drawImage(
          imageComponent.image,
          positionComponent.position.x - imageComponent.width / 2,
          positionComponent.position.y - imageComponent.height / 2,
          imageComponent.width,
          imageComponent.height
        );
      }
    }
  }

  private renderCollisionIndicator(context: SystemContext): void {
    const { ctx } = context;
    const entities = this.entityManager.queryEntities([
      "CollisionIndicatorComponent",
      "PositionComponent",
      "RenderComponent",
    ]);

    for (const entity of entities) {
      const positionComponent =
        this.entityManager.getComponent<PositionComponent>(
          entity,
          "PositionComponent"
        );
      const renderComponent = this.entityManager.getComponent<RenderComponent>(
        entity,
        "RenderComponent"
      );

      if (positionComponent && renderComponent) {
        ctx.save();
        ctx.beginPath();
        ctx.arc(
          positionComponent.position.x,
          positionComponent.position.y,
          renderComponent.radius + 5,
          0,
          Math.PI * 2
        );
        ctx.strokeStyle = "red";
        ctx.lineWidth = 3;
        ctx.stroke();
        ctx.closePath();
        ctx.restore();
      }
    }
  }
  private renderFadeEffect(context: SystemContext): void {
    const { ctx } = context;
    const entities = this.entityManager.queryEntities(["FadeComponent"]);

    for (const entity of entities) {
      const fadeComponent = this.entityManager.getComponent<FadeComponent>(
        entity,
        "FadeComponent"
      );

      if (fadeComponent) {
        ctx.save();
        ctx.fillStyle = `rgba(12, 12, 12, ${fadeComponent.alpha})`;
        ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        ctx.restore();
      }
    }
  }
}

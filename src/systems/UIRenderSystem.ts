import {
  PositionComponent,
  TextComponent,
  ImageComponent,
  RenderComponent,
  CollisionIndicatorComponent,
} from "../components";
import { ThemeManager } from "../managers/ThemeManager";
import { ThemeChangedEvent } from "../events/ThemeEvents";
import { MuteStateChangedEvent } from "../events/AudioEvents";
import { AudioManager } from "../managers/AudioManager";
import { System } from "./System";
import { SystemContext } from "../core/SystemContext";
import { IGameContext } from "../core/GameContext";

interface FadeOverlayProvider {
  fadeAlpha: number;
}

export class UIRenderSystem extends System {
  private themeManager: ThemeManager;
  private audioManager: AudioManager;
  private boundThemeChange = this.handleThemeChange.bind(this);
  private boundMuteStateChanged = this.handleMuteStateChanged.bind(this);

  constructor(context: IGameContext) {
    super(context);
    this.audioManager = context.audioManager;
    this.themeManager = context.themeManager;
    this.eventBus.subscribe("themeChanged", this.boundThemeChange);
    this.eventBus.subscribe("muteStateChanged", this.boundMuteStateChanged);
    this.handleThemeChange(
      new ThemeChangedEvent(this.themeManager.getThemeColors())
    );
  }

  public dispose(): void {
    this.eventBus.unsubscribe("themeChanged", this.boundThemeChange);
    this.eventBus.unsubscribe("muteStateChanged", this.boundMuteStateChanged);
  }

  private updateSoundIcon(isMuted: boolean): void {
    const theme = this.themeManager.getCurrentTheme();
    const entities = this.entityManager.queryEntities([ImageComponent.name]);

    for (const entity of entities) {
      const imageComponent = this.entityManager.getComponent<ImageComponent>(
        entity,
        ImageComponent.name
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
    const theme = this.themeManager.getCurrentTheme();
    const entities = this.entityManager.queryEntities([ImageComponent.name]);

    for (const entity of entities) {
      const imageComponent = this.entityManager.getComponent<ImageComponent>(
        entity,
        ImageComponent.name
      );
      if (imageComponent) {
        if (imageComponent.name === "sound-icon") {
          this.updateSoundIcon(this.audioManager.getMuted());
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
    this.renderGameOverOverlay(context);
    this.renderTextElements(context);
    this.renderImageElements(context);
  }

  private renderTextElements(context: SystemContext): void {
    const { ctx } = context;
    const entities = this.entityManager.queryEntities([
      PositionComponent.name,
      TextComponent.name,
    ]);

    for (const entity of entities) {
      const positionComponent =
        this.entityManager.getComponent<PositionComponent>(
          entity,
          PositionComponent.name
        );
      const textComponent = this.entityManager.getComponent<TextComponent>(
        entity,
        TextComponent.name
      );

      if (positionComponent && textComponent) {
        ctx.save();
        ctx.fillStyle = textComponent.color;
        ctx.font = textComponent.font;
        ctx.textAlign = textComponent.alignment;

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
      PositionComponent.name,
      ImageComponent.name,
    ]);

    for (const entity of entities) {
      const positionComponent =
        this.entityManager.getComponent<PositionComponent>(
          entity,
          PositionComponent.name
        );
      const imageComponent = this.entityManager.getComponent<ImageComponent>(
        entity,
        ImageComponent.name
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
      CollisionIndicatorComponent.name,
      PositionComponent.name,
      RenderComponent.name,
    ]);

    for (const entity of entities) {
      const positionComponent =
        this.entityManager.getComponent<PositionComponent>(
          entity,
          PositionComponent.name
        );
      const renderComponent = this.entityManager.getComponent<RenderComponent>(
        entity,
        RenderComponent.name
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

  private renderGameOverOverlay(context: SystemContext): void {
    const { ctx } = context;
    const currentState = this.context.gameStateManager.currentState;
    if (currentState && "fadeAlpha" in currentState) {
      const fadeAlpha = (currentState as FadeOverlayProvider).fadeAlpha;
      if (fadeAlpha > 0) {
        ctx.save();
        ctx.fillStyle = `rgba(0, 0, 0, ${fadeAlpha * 0.8})`;
        ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        ctx.restore();
      }
    }
  }
}

import { EntityManager } from "./EntityManager";
import { PositionComponent } from "../components/PositionComponent";
import { TextComponent } from "../components/TextComponent";
import { ImageComponent } from "../components/ImageComponent";
import { EventBus } from "./EventBus";
import { ThemeSystem } from "./ThemeSystem";
import { ThemeChangedEvent } from "../events/ThemeEvents";
import { MuteStateChangedEvent } from "../events/AudioEvents";
import { AudioSystem } from "./AudioSystem";
import { gameConfig } from "../config/game-config";

export class UIRenderSystem {
  private themeSystem: ThemeSystem;
  private audioSystem: AudioSystem;

  constructor(
    private entityManager: EntityManager,
    private context: CanvasRenderingContext2D,
    private eventBus: EventBus,
    audioSystem: AudioSystem
  ) {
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
    const soundIconConfig = gameConfig.ui.soundIcon;

    const entities = this.entityManager.queryEntities(["ImageComponent"]);
    for (const entity of entities) {
      const imageComponent = this.entityManager.getComponent<ImageComponent>(
        entity,
        "ImageComponent"
      );

      if (imageComponent && imageComponent.name === "sound-icon") {
        const themeConfig =
          theme === "dark" ? soundIconConfig.dark : soundIconConfig.light;
        imageComponent.image.src = isMuted ? themeConfig.off : themeConfig.on;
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
        } else {
          imageComponent.image.src =
            theme === "dark" ? imageComponent.darkSrc : imageComponent.lightSrc;
        }
      }
    }
  }

  public update(): void {
    this.renderTextElements();
    this.renderImageElements();
  }

  private renderTextElements(): void {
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
        this.context.save();
        this.context.fillStyle = textComponent.color;
        this.context.font = textComponent.font;
        this.context.textAlign = textComponent.alignment;

        if (textComponent.shadowColor) {
          this.context.shadowColor = textComponent.shadowColor;
        }
        if (textComponent.shadowBlur) {
          this.context.shadowBlur = textComponent.shadowBlur;
        }
        if (textComponent.shadowOffsetX) {
          this.context.shadowOffsetX = textComponent.shadowOffsetX;
        }
        if (textComponent.shadowOffsetY) {
          this.context.shadowOffsetY = textComponent.shadowOffsetY;
        }

        this.context.textBaseline = "middle";
        this.context.fillText(
          textComponent.text,
          positionComponent.position.x,
          positionComponent.position.y
        );
        this.context.restore();
      }
    }
  }

  private renderImageElements(): void {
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
      if (positionComponent && imageComponent && imageComponent.isLoaded) {
        this.context.drawImage(
          imageComponent.image,
          positionComponent.position.x - imageComponent.width / 2,
          positionComponent.position.y - imageComponent.height / 2,
          imageComponent.width,
          imageComponent.height
        );
      }
    }
  }
}

import { EntityManager } from "./EntityManager";
import { PositionComponent } from "../components/PositionComponent";
import { ImageComponent } from "../components/ImageComponent";
import { ThemeSystem } from "./ThemeSystem";
import { EventBus } from "./EventBus";
import { ThemeChangedEvent } from "../events/ThemeEvents";

export class ImageRenderSystem {
  private themeSystem: ThemeSystem;

  constructor(
    private entityManager: EntityManager,
    private context: CanvasRenderingContext2D,
    private eventBus: EventBus
  ) {
    this.themeSystem = ThemeSystem.getInstance();
    this.eventBus.subscribe("themeChanged", this.handleThemeChange);
    this.handleThemeChange(
      new ThemeChangedEvent(this.themeSystem.getThemeColors())
    );
  }

  private handleThemeChange = (event: ThemeChangedEvent): void => {
    const theme = this.themeSystem.getCurrentTheme();
    const entities = this.entityManager.queryEntities(["ImageComponent"]);

    for (const entity of entities) {
      const imageComponent = this.entityManager.getComponent<ImageComponent>(
        entity,
        "ImageComponent"
      );
      if (imageComponent) {
        imageComponent.image.src =
          theme === "dark" ? imageComponent.darkSrc : imageComponent.lightSrc;
      }
    }
  };

  public update(): void {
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
        // Always render from the center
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

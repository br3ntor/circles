import { FadeComponent } from "../components/FadeComponent";
import { System } from "./System";
import { SystemContext } from "../core/SystemContext";

export class FadeSystem extends System {
  public update(context: SystemContext): void {
    const { deltaTime } = context;
    const entities = this.entityManager.queryEntities(["FadeComponent"]);

    for (const entity of entities) {
      const fadeComponent = this.entityManager.getComponent<FadeComponent>(
        entity,
        "FadeComponent"
      );

      if (fadeComponent) {
        fadeComponent.elapsedTime += deltaTime;

        if (fadeComponent.elapsedTime >= fadeComponent.duration) {
          fadeComponent.onComplete?.();
          if (!fadeComponent.persist) {
            this.entityManager.removeComponent(entity, "FadeComponent");
          }
        }
      }
    }
  }
}

import { EntityConfig } from "../entity-factories/types";
import * as Components from "../components/index";

export type Entity = number;

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type Component = any;

const componentMap = new Map<string, new (...args: any[]) => any>();
for (const componentName in Components) {
  const component = (Components as any)[componentName];
  if (typeof component === "function" && component.prototype) {
    componentMap.set(componentName, component);
  }
}

export class EntityManager {
  private entities = new Map<Entity, Map<string, Component>>();
  private nextEntityId = 0;

  public createEntity(): Entity {
    const entity = this.nextEntityId++;
    this.entities.set(entity, new Map());
    return entity;
  }

  public createEntityFromConfig(config: EntityConfig): Entity {
    const entity = this.createEntity();
    if (!config || !config.components) {
      return entity;
    }
    for (const componentName in config.components) {
      const componentConfig = config.components[componentName];
      const ComponentClass = componentMap.get(componentName);
      if (ComponentClass) {
        const args = Array.isArray(componentConfig)
          ? componentConfig
          : Object.values(componentConfig);

        const finalArgs = args.map((arg) =>
          typeof arg === "function" ? arg() : arg
        );

        const component = new ComponentClass(...finalArgs);
        this.addComponent(entity, component);
      }
    }
    return entity;
  }

  public destroyEntity(entity: Entity): void {
    this.entities.delete(entity);
  }

  public addComponent(entity: Entity, component: Component): void {
    const componentName = component.constructor.name;
    this.entities.get(entity)?.set(componentName, component);
  }

  public removeComponent(entity: Entity, componentType: string): void {
    this.entities.get(entity)?.delete(componentType);
  }

  public hasComponent(entity: Entity, componentType: string): boolean {
    return this.entities.get(entity)?.has(componentType) ?? false;
  }

  public getComponent<T extends Component>(
    entity: Entity,
    componentType: string
  ): T | undefined {
    return this.entities.get(entity)?.get(componentType) as T | undefined;
  }

  public getAllComponents(entity: Entity): Map<string, Component> | undefined {
    return this.entities.get(entity);
  }

  public queryEntities(componentTypes: string[]): Entity[] {
    const result: Entity[] = [];
    for (const [entity, components] of this.entities.entries()) {
      if (componentTypes.every((ct) => components.has(ct))) {
        result.push(entity);
      }
    }
    return result;
  }
}

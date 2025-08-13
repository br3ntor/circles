# ReadyToStartState Implementation Plan

This plan outlines the steps to implement the `ReadyToStartState` functionality in the existing ECS architecture.

## 1. Update `LevelConfig` Type

The `LevelConfig` in `src/config/ecs/types.ts` needs to be updated to include the player, goal, and guardians.

**File:** `src/config/ecs/types.ts`

```typescript
import { EntityConfig } from "../../entity-factories/types";

export interface LevelConfig {
  player: EntityConfig;
  goal: EntityConfig;
  guardians: EntityConfig[];
  entities: EntityConfig[];
  music?: string;
}

export type CollisionBehaviorMode = "none" | "repel" | "resolve";
export type LightingBehaviorMode = "none" | "lightUp";
export type WallBehaviorMode =
  | "collide"
  | "teleport"
  | "seamless"
  | "wander"
  | "none";
```

## 2. Create Entity Configurations

We will create the configurations for the player, goal, and guardians in `src/config/ecs/level-configs.ts`.

**File:** `src/config/ecs/level-configs.ts`

```typescript
// ... existing imports

// Player Config
const playerConfig: EntityConfig = {
  components: {
    PositionComponent: { x: 50, y: window.innerHeight / 2 },
    VelocityComponent: { velocity: new Vector2(0, 0) },
    RenderComponent: {
      color: "#FF0000", // Example color
      radius: 30,
      opacity: 1,
      fillOpacity: 1,
      isVisible: true,
      isLit: true,
    },
    PlayerTagComponent: {},
    ClickableComponent: {},
  },
};

// Goal Config
const goalConfig: EntityConfig = {
  components: {
    PositionComponent: { x: window.innerWidth - 50, y: window.innerHeight / 2 },
    RenderComponent: {
      color: "#00FF00", // Example color
      radius: 20,
      opacity: 1,
      fillOpacity: 0,
      isVisible: true,
      isLit: false,
    },
  },
};

// Guardian Config
const createGuardianConfig = (angle: number): EntityConfig => {
  const radius = 50;
  const distance = radius;
  const goalPosition = { x: window.innerWidth - 50, y: window.innerHeight / 2 };
  const x = goalPosition.x + Math.cos(angle) * distance;
  const y = goalPosition.y + Math.sin(angle) * distance;

  return {
    components: {
      PositionComponent: { x, y },
      VelocityComponent: { velocity: new Vector2(0, 0) },
      RenderComponent: {
        color: "#FFFF00", // Example color
        radius: 10,
        opacity: 1,
        fillOpacity: 1,
        isVisible: true,
        isLit: false,
      },
      EnemyTagComponent: {},
      // We will add behavior components later
    },
  };
};

const createGuardians = (count: number): EntityConfig[] => {
  const guardians: EntityConfig[] = [];
  const spaceBetween = (Math.PI * 2) / count;
  for (let i = 0; i < count; i++) {
    const angle = i * spaceBetween;
    guardians.push(createGuardianConfig(angle));
  }
  return guardians;
};

const levelOne: LevelConfig = {
  music: "level1",
  player: playerConfig,
  goal: goalConfig,
  guardians: createGuardians(6),
  entities: createRandomParticleSwarm(100),
};

// ... rest of the file
```

## 3. Create Wall Entity and System

We need a new component for the wall and a system to render it.

**New File:** `src/components/WallComponent.ts`

```typescript
export class WallComponent {}
```

**New File:** `src/systems/WallRenderSystem.ts`

```typescript
import { System } from "./System";
import { EntityManager } from "../core/EntityManager";
import { WallComponent } from "../components/WallComponent";
import { PositionComponent } from "../components/core/PositionComponent";

export class WallRenderSystem extends System {
  constructor(
    private entityManager: EntityManager,
    private canvas: HTMLCanvasElement
  ) {
    super();
  }

  update(deltaTime: number): void {
    const entities = this.entityManager.getEntitiesWithComponent(WallComponent);
    const ctx = this.canvas.getContext("2d");
    if (!ctx) return;

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(100, 0);
    ctx.lineTo(100, this.canvas.height);
    ctx.lineWidth = 10;
    ctx.strokeStyle = "#DEDEDE"; // Replace with theme color
    ctx.stroke();
    ctx.closePath();
    ctx.restore();
  }
}
```

## 4. Implement `ReadyToStartState` Logic

Update `ReadyToStartState.ts` to use the new configurations and systems.

**File:** `src/fsm/ReadyToStartState.ts`

```typescript
// ... imports
import { levels } from "../config/ecs/level-configs";
import { createEntityFromConfig } from "../entity-factories/createEntity";
import { WallComponent } from "../components/WallComponent";
import { FrozenComponent } from "../components/FrozenComponent"; // We will create this

export class ReadyToStartState extends State {
  private levelEntities: Entity[] = [];
  private wallEntity: Entity | null = null;

  // ... constructor

  public enter(): void {
    super.enter();
    this.eventBus.subscribe("keyDown", this.handleKeyDown);
    this.eventBus.subscribe("click", this.handleClick);

    // Load level 1
    const levelConfig = levels[0];

    // Create Player
    const player = createEntityFromConfig(
      this.entityManager,
      this.game.getAssetManager(),
      levelConfig.player
    );
    this.entityManager.addComponent(player, new FrozenComponent());
    this.levelEntities.push(player);

    // Create Goal
    const goal = createEntityFromConfig(
      this.entityManager,
      this.game.getAssetManager(),
      levelConfig.goal
    );
    this.entityManager.addComponent(goal, new FrozenComponent());
    this.levelEntities.push(goal);

    // Create Guardians
    levelConfig.guardians.forEach((guardianConfig) => {
      const guardian = createEntityFromConfig(
        this.entityManager,
        this.game.getAssetManager(),
        guardianConfig
      );
      this.entityManager.addComponent(guardian, new FrozenComponent());
      this.levelEntities.push(guardian);
    });

    // Create Particles
    levelConfig.entities.forEach((entityConfig) => {
      const entity = createEntityFromConfig(
        this.entityManager,
        this.game.getAssetManager(),
        entityConfig
      );
      this.entityManager.addComponent(entity, new FrozenComponent());
      this.levelEntities.push(entity);
    });

    // Create Wall
    this.wallEntity = this.entityManager.createEntity();
    this.entityManager.addComponent(this.wallEntity, new WallComponent());

    // Start Message UI
    // ... (existing UI code)
  }

  public exit(): void {
    super.exit();
    this.eventBus.unsubscribe("keyDown", this.handleKeyDown);
    this.eventBus.unsubscribe("click", this.handleClick);

    // Unfreeze entities
    this.levelEntities.forEach((entity) => {
      if (this.entityManager.hasComponent(entity, FrozenComponent)) {
        this.entityManager.removeComponent(entity, FrozenComponent);
      }
    });

    // Destroy the wall
    if (this.wallEntity) {
      this.entityManager.destroyEntity(this.wallEntity);
    }

    // Destroy UI entities
    // ... (existing UI cleanup)
  }

  // ... update, handleKeyDown, handleClick, startGame
}
```

## 5. Create `FrozenComponent`

**New File:** `src/components/FrozenComponent.ts`

```typescript
export class FrozenComponent {}
```

## 6. Update Systems to Respect `FrozenComponent`

We need to update systems like `MovementSystem`, `BehaviorSystem`, etc., to not process entities that have the `FrozenComponent`.

**Example: `MovementSystem`**

```typescript
// In MovementSystem.update()
const entities = this.entityManager.getEntitiesWithComponents([
  PositionComponent,
  VelocityComponent,
]);

for (const entity of entities) {
  if (this.entityManager.hasComponent(entity, FrozenComponent)) {
    continue;
  }
  // ... rest of the movement logic
}
```

This provides a clear roadmap. I'm ready to switch to code mode to start implementing these changes.

How does this plan sound to you?

# ECS Architecture Refactoring Plan

This document outlines potential architectural improvements for the ECS (Entity Component System) to enhance organization, scalability, and maintainability.

---

## 1. System and Component Organization

As the project grows, the flat structure of the `src/components` and `src/systems` directories will become difficult to manage. We should group related components and systems into subdirectories based on their feature or domain.

### Recommended Structure

```
src/
├── components/
│   ├── core/
│   │   ├── PositionComponent.ts
│   │   └── VelocityComponent.ts
│   ├── wall/
│   │   ├── WallBounceComponent.ts
│   │   ├── WallWrapComponent.ts
│   │   └── WallSeamlessWrapComponent.ts
│   └── index.ts  // Barrel file to re-export all components
└── systems/
    ├── core/
    │   ├── MovementSystem.ts
    │   └── RenderSystem.ts
    ├── wall/
    │   ├── WallBounceSystem.ts
    │   ├── WallWrapSystem.ts
    │   └── WallSeamlessWrapSystem.ts
    └── index.ts // Barrel file to re-export all systems
```

### Action Items

- [ ] Create subdirectories within `src/components` and `src/systems` for each feature domain (e.g., `core`, `wall`, `ai`).
- [ ] Move existing components and systems into their respective new subdirectories.
- [ ] Update the `index.ts` barrel files in `src/components` and `src/systems` to export all items from the subdirectories.
- [ ] Update all import paths throughout the project to use the new barrel files (e.g., `import { WallBounceSystem } from "./systems"`).

---

## 2. Enforcing System Consistency

To ensure all systems are interchangeable and follow a consistent design pattern, we should enforce a common structure using either an interface or an abstract base class.

### Option A: `ISystem` Interface (The "Contract" Approach)

Define a contract that all systems must adhere to.

**Pros:** Lightweight, flexible.
**Cons:** Cannot enforce constructor signatures or share code.

```typescript
// src/systems/ISystem.ts
export interface ISystem {
  update(deltaTime?: number): void;
}
```

### Option B: `System` Abstract Class (The "Blueprint" Approach) - **RECOMMENDED**

Define a blueprint that provides a base implementation and enforces a common structure.

**Pros:** Enforces constructor signatures, reduces boilerplate, allows for shared helper methods.
**Cons:** Slightly more rigid than an interface.

```typescript
// src/systems/System.ts
import { EntityManager } from "./EntityManager";

export abstract class System {
  protected entityManager: EntityManager;
  protected canvas: HTMLCanvasElement;

  constructor(entityManager: EntityManager, canvas: HTMLCanvasElement) {
    this.entityManager = entityManager;
    this.canvas = canvas;
  }

  public abstract update(deltaTime?: number): void;
}
```

### Action Items

- [ ] **(Recommended)** Create a `src/systems/System.ts` abstract base class.
- [ ] Refactor all existing systems to `extend System`.
- [ ] Remove redundant property declarations and constructor logic from the subclasses.
- [ ] Ensure all systems correctly implement the `update` method.

---

## 3. Centralized System Management in `game.ts`

To simplify the main game loop, we can centralize the instantiation and updating of systems.

### Recommended Approach: System Registration Array

Create an array of all system classes in the `systems` barrel file and loop through it in `game.ts`.

**1. Update `src/systems/index.ts`:**

```typescript
// ... individual exports
import { MovementSystem } from "./core/MovementSystem";
import { WallBounceSystem } from "./wall/WallBounceSystem";

export const ALL_SYSTEMS = [
  MovementSystem,
  WallBounceSystem,
  // ... all other systems
];
```

**2. Simplify `game.ts`:**

```typescript
import { ALL_SYSTEMS } from "./systems";

export class Game {
  private systems: System[] = []; // Using the base class as the type

  constructor() {
    // ...
    for (const SystemClass of ALL_SYSTEMS) {
      this.systems.push(new SystemClass(this.entityManager, this.canvas));
    }
  }

  private update(deltaTime: number) {
    // ...
    for (const system of this.systems) {
      system.update(deltaTime);
    }
  }
}
```

### Action Items

- [ ] Create and export the `ALL_SYSTEMS` array from `src/systems/index.ts`.
- [ ] Refactor the `Game` class in `src/game.ts` to use the `ALL_SYSTEMS` array for instantiation and updates.

---

## 4. Handling Diverse System Needs (The Context Object)

A challenge with an automated system loop is that different systems have different needs (e.g., some need `deltaTime`, some need `unscaledDeltaTime`, some need none). The best way to handle this is with a "Context Object".

### Recommended Approach: The `SystemContext` Object

Instead of passing multiple, inconsistent parameters to `update` methods, we pass a single, consistent `SystemContext` object that holds all potentially required information.

**1. Define the `SystemContext` Interface:**

```typescript
export interface SystemContext {
  deltaTime: number;
  unscaledDeltaTime: number;
  ctx: CanvasRenderingContext2D;
  // Add other global dependencies here as needed
}
```

**2. Update the `System` Base Class:**
The base class will now enforce a consistent `update` and `draw` signature. We provide default empty implementations so subclasses only need to override the methods they actually use.

```typescript
// src/systems/System.ts
export abstract class System {
  // ... constructor

  // For logic updates
  public update(context: SystemContext): void {
    // Default implementation is to do nothing
  }

  // For rendering updates
  public draw(context: SystemContext): void {
    // Default implementation is to do nothing
  }
}
```

**3. Refactor the `Game` Loop:**
The main loop becomes clean and future-proof. We can also separate systems into `logic` and `render` groups for a cleaner update cycle.

```typescript
// src/game.ts
export class Game {
  private logicSystems: System[] = [
    /* e.g., MovementSystem, CollisionSystem */
  ];
  private renderSystems: System[] = [
    /* e.g., RenderSystem, UIRenderSystem */
  ];

  private update(deltaTime: number) {
    const context: SystemContext = {
      deltaTime,
      unscaledDeltaTime: this.timeSystem.unscaledDeltaTime,
      ctx: this.ctx,
    };
    for (const system of this.logicSystems) {
      system.update(context);
    }
  }

  private draw() {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    const context: SystemContext = {
      /* ... */
    };
    for (const system of this.renderSystems) {
      system.draw(context);
    }
  }
}
```

### Action Items

- [ ] Define a `SystemContext` interface to hold all global data for systems.
- [ ] Modify the `System` abstract base class to include `update(context: SystemContext)` and `draw(context: SystemContext)` methods with default empty implementations.
- [ ] Refactor all systems to accept the `SystemContext` object, even if they don't use it.
- [ ] Separate systems into `logicSystems` and `renderSystems` arrays in `game.ts`.
- [ ] Update the main `update` and `draw` loops in `game.ts` to iterate over the respective system arrays and pass the `SystemContext`.

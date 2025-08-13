# ReadyToStartState Implementation Report

This report details the changes made to implement the `ReadyToStartState` functionality within the ECS architecture.

## 1. Entity and Component Configuration

- **`src/config/ecs/types.ts`**: The `LevelConfig` interface was updated to include `player`, `goal`, and `guardians` entity configurations.
- **`src/entity-factories/types.ts`**: The `ComponentConfig` type union was expanded to include configurations for new components: `ClickableComponentConfig`, `BoundingBoxComponentConfig`, `PlayerTagComponentConfig`, and `EnemyTagComponentConfig`.
- **`src/config/ecs/level-configs.ts`**:
  - New entity configurations were created for the `player`, `goal`, and `guardians`.
  - The `player` configuration includes `PositionComponent`, `VelocityComponent`, `RenderComponent`, `PlayerTagComponent`, `ClickableComponent`, and `BoundingBoxComponent`.
  - The `goal` configuration includes `PositionComponent` and `RenderComponent`.
  - The `guardians` are generated dynamically with `PositionComponent`, `VelocityComponent`, `RenderComponent`, and `EnemyTagComponent`.
  - `levelOne` and `levelTwo` were updated to include the new `player`, `goal`, and `guardian` configurations.
- **`src/components/BoundingBoxComponent.ts`**: A new component was created to define a clickable area for entities.
- **`src/components/FrozenComponent.ts`**: A new tag component was created to mark entities that should be paused.
- **`src/components/wall/WallComponent.ts`**: A new tag component was created to identify the wall entity.

## 2. System Implementation and Updates

- **`src/systems/wall/WallRenderSystem.ts`**: A new system was created to handle the rendering of the wall entity. It queries for entities with `WallComponent` and draws a vertical line on the canvas.
- **`src/systems/index.ts`**: The new `WallRenderSystem` was added to the `ALL_SYSTEMS` array to be included in the game's system updates.
- **`src/systems/core/MovementSystem.ts`**: Updated to check for `FrozenComponent` and skip movement calculations for frozen entities.
- **`src/systems/BehaviorSystem.ts`**: Updated to check for `FrozenComponent` and skip behavior updates for frozen entities.
- **`src/systems/EmitterSystem.ts`**: Updated to check for `FrozenComponent` and skip particle emission for frozen entities.
- **`src/entity-factories/createEntity.ts`**: The `createEntityFromConfig` function was updated to handle the creation of `ClickableComponent`, `BoundingBoxComponent`, `PlayerTagComponent`, and `EnemyTagComponent` from entity configurations.

## 3. State Machine (`ReadyToStartState`)

- **`src/fsm/ReadyToStartState.ts`**:
  - **`enter()` method**:
    - Loads the level configuration.
    - Creates the player, goal, guardians, and other level entities using `createEntityFromConfig`.
    - Adds the `FrozenComponent` to all created entities to keep them static.
    - Creates a `WallComponent` for the wall entity.
    - Sets up the `onClick` handler for the player's `ClickableComponent` to call the `startGame` method.
    - Removes direct rendering of the wall.
  - **`exit()` method**:
    - Removes the `FrozenComponent` from all level entities, allowing them to become active in the `PlayingState`.
    - Destroys the wall entity.
    - Cleans up UI entities.
  - **Input Handling**:
    - The spacebar keydown event is handled to start the game.
    - The direct `click` event handler was removed in favor of using the `ClickableSystem` and the `onClick` callback on the player's `ClickableComponent`.

This concludes the summary of changes for the `ReadyToStartState` implementation.

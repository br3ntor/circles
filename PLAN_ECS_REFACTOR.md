# ECS Refactoring Plan

## Progress

- [x] Phase 1: Kill Singletons (ThemeSystem, ScoreSystem) — committed `cce03c0`
- [x] Phase 2: Extract FSM from GameStateSystem
- [x] Phase 3: Move entity creation out of FSM states
- [x] Phase 4: Fix TransitionState.draw() accessing Game internals — `TransitionState.draw()` was already removed during Phase 3; no `this.game["..."]` bracket notation access patterns remain
- [x] Phase 5: Clean up console.log statements — created `src/lib/logger.ts` with `debug()`/`info()`/`warn()`/`error()` methods; removed noisy logs ("Pressing space.", "Theme changed", "Cleaning up entities..."); kept flow-tracing logs in `StateMachine`, `LevelManager`, `LevelSetupSystem`, `GoalSystem`
- [x] Phase 6: EntityManager stringly-typed component names — all 164+ call sites now use `Component.name`
- [x] Phase 7: System event subscription cleanup — added `dispose()` to System base class, `PlayerMovementSystem` implements it, `SystemManager.disposeAll()` exists (not wired into cleanup since systems live for entire game lifetime)
- [ ] Phase 8: createEntityFromConfig switch statement (deferred)

## Goal

Move this codebase toward proper ECS patterns. The current architecture has an ECS skeleton (EntityManager, Components, Systems) but several anti-patterns undermine it: singletons, FSM states manipulating entities directly, and systems that hold game state.

## Current State (Summary)

- **Entry**: `src/index.ts` → `new Game().init()`
- **Game loop**: `Game.animate()` → `Game.update()` (logic systems) → `Game.draw()` (render systems)
- **ECS**: EntityManager stores entities as `Map<id, Map<componentName, component>>`. Systems query via stringly-typed component names.
- **FSM**: 14 state classes in `src/fsm/` manage game flow (mainMenu → playing → levelComplete → transition → etc.)
- **Context**: `IGameContext` is passed to systems at construction time
- **Events**: EventBus decouples systems for things like `toggleMute`, `toggleTheme`, `changeState`

---

## Phase 1: Kill Singletons (Highest Impact)

Two classes use the singleton pattern, which is an ECS anti-pattern. They hold mutable state and are accessed via `getInstance()` from 17 call sites across the codebase.

### 1.1 `ThemeSystem` → inject via context

**Current**: `ThemeSystem.getInstance().getCurrentTheme()` / `getThemeColors()` / `setCanvas()` / `setEventBus()`

**Steps**:
1. Add `themeSystem: ThemeSystem` to `IGameContext` and `GameContext`
2. In `Game.init()`, pass `this.themeSystem` to `GameContext` constructor instead of calling `getInstance()`
3. In `Game` constructor, remove the two `ThemeSystem.getInstance()` calls — the context already has it
4. Update all 10+ call sites in FSM states, `LevelManager`, `TransitionSystem`, `UIRenderSystem` to use `this.context.themeSystem` instead of `ThemeSystem.getInstance()`
5. Make `ThemeSystem` constructor public (remove private)
6. Remove `static instance` and `getInstance()`

**Files affected**: `src/core/GameContext.ts`, `src/game.ts`, `src/systems/ThemeSystem.ts`, `src/fsm/State.ts`, `src/fsm/MainMenuState.ts`, `src/fsm/LeaderboardState.ts`, `src/managers/LevelManager.ts`, `src/systems/TransitionSystem.ts`, `src/systems/UIRenderSystem.ts`, `src/entity-factories/createGuardian.ts`

### 1.2 `ScoreSystem` → inject via context

**Current**: `ScoreSystem.getInstance().setTotalTime()` / `getTotalTime()` / `calculateScore()`

**Steps**:
1. Add `scoreSystem: ScoreSystem` to `IGameContext` and `GameContext`
2. In `Game.init()`, create `new ScoreSystem()` and pass it to `GameContext`
3. Update `PlayingState` and `GameCompleteState` to use `this.context.scoreSystem` instead of `getInstance()`
4. Make `ScoreSystem` constructor public (remove private)
5. Remove `static instance` and `getInstance()`

**Files affected**: `src/core/GameContext.ts`, `src/game.ts`, `src/systems/ScoreSystem.ts`, `src/fsm/PlayingState.ts`, `src/fsm/GameCompleteState.ts`

---

## Phase 2: Extract FSM from GameStateSystem

`GameStateSystem` is misnamed — it doesn't follow ECS patterns. It holds a `states` map, creates FSM state instances, subscribes to events, and manages the state machine. It should be a standalone module.

### 2.1 Restructure state management

**Current**: `GameStateSystem` holds `states: { [key: string]: State }`, creates states in `initializeStates()`, handles `changeState` events, creates `PausedState` and `GameOverState` dynamically with parameters.

**Steps**:
1. Create `src/core/GameStateManager.ts` (or `GameFlowManager.ts`) — a standalone class that owns the FSM
2. Move the `states` map, `initializeStates()`, `onChangeState()`, and event subscriptions into this new class
3. `GameStateSystem` becomes a thin system that delegates to `GameStateManager` — or better, remove it entirely and have `Game.update()` call the manager directly (as it already does on line 247: `this.gameStateSystem.update(deltaTime, ...)`)
4. The manager should be created in `Game.init()` and stored as `gameStateManager` (not `gameStateSystem`)
5. Update `Game` to reference `this.gameStateManager` instead of `this.gameStateSystem`

**Key design decision**: Should the FSM be part of `IGameContext` or owned by `Game` directly? Since it needs `Game` (for `freezeSimulation`, `cleanup`, `getLevelManager`), it probably stays as a field on `Game` and is only referenced by state classes. Don't put it in context.

**Files affected**: `src/systems/GameStateSystem.ts`, `src/game.ts`, `src/fsm/*.ts` (minor updates to constructor signatures)

---

## Phase 3: Move Entity Creation Out of FSM States

FSM states (`PlayingState`, `GameOverState`, `LevelCompleteState`, `ReadyToStartState`, `TransitionState`) all create, destroy, and modify entities in `enter()`/`exit()`. In proper ECS, entity lifecycle belongs in systems or a dedicated manager.

### 3.1 Create a `LevelSetupSystem`

**Purpose**: Encapsulate all level-related entity creation and cleanup.

**Steps**:
1. Create `src/systems/LevelSetupSystem.ts`
2. Move the entity creation logic from `ReadyToStartState.enter()` and `LevelManager.loadLevelSetup()` into this system
3. The system should expose methods like:
   - `loadLevel(levelIndex: number)` → returns entity references or publishes events
   - `cleanupLevel()` → destroys level entities (keeps persistent UI)
   - `cleanupAll()` → destroys everything except `PersistentUIComponent` entities
4. FSM states call `levelSetupSystem.loadLevel()` instead of `levelManager.loadLevelSetup()` + manual entity manipulation

### 3.2 Clean up `PlayingState`

**Current**: Creates `timerEntity` with `PositionComponent` and `TextComponent` in `enter()`, destroys it in `exit()`, subscribes to `collision` event.

**Steps**:
1. Remove timer entity creation from `PlayingState.enter()` — let `LevelSetupSystem` handle it, or create a `TimerSystem` that manages the timer display entity automatically when the playing state begins
2. Keep the event subscription in `enter()`/`unsubscribe` in `exit()` — this is acceptable for state-specific behavior
3. The `handleCollision` method that checks `PlayerTagComponent` and transitions to `gameOver` should ideally be in a system, but this is a reasonable state-level concern. Leave it for now.

### 3.3 Clean up `GameOverState`

**Current**: Creates `gameOverUiEntities` (text + fade entities), modifies `collidedEntity` by adding `CollisionIndicatorComponent`.

**Steps**:
1. Create a `GameOverSystem` that handles creating the "YOU DIED" overlay when triggered by a `player-died` event
2. `GameOverState.enter()` becomes a no-op (or just subscribes to restart input)
3. `GameOverState.exit()` becomes a no-op (or just unsubscribes)

### 3.4 Clean up `LevelCompleteState`

**Current**: Sets `guardianComponent.state = "closing"` on all guardians, polls `guardianComponent.state === "returned"` in `update()`.

**Steps**:
1. This is mostly fine — it's reading component state and triggering behavior. The guardian movement logic itself is in the `GuardianSystem`, which is correct.
2. Minor: consider having `LevelCompleteState` publish a `startLevelComplete` event that `GuardianSystem` responds to, rather than directly mutating `guardianComponent.state`. This is a lower priority.

### 3.5 Clean up `TransitionState`

**Current**: Subscribes to `start-transition-in` / `transition-complete` events, calls `game.cleanup()` and `levelManager.loadLevelSetup()` in `update()`, accesses `this.game["systemManager"]` to call render systems directly.

**Steps**:
1. Remove `TransitionState.draw()` — the transition system (`TransitionSystem`) already handles rendering the circle wipe. This state shouldn't be calling render systems directly.
2. Move `game.cleanup()` and `levelManager.loadLevelSetup()` out of `TransitionState.update()` into a dedicated transition flow managed by `GameStateManager`. The state machine should orchestrate: transition-in → cleanup → load new level → transition-out → playing.
3. Consider merging `TransitionState` into the state machine logic entirely — it's only 2 phases and doesn't need its own FSM state.

---

## Phase 4: Fix TransitionState.draw() Accessing Game Internals

**Current**: `TransitionState.draw()` reaches into `this.game["systemManager"]` (using bracket notation to bypass private), finds render systems by name, and calls `draw()` directly.

**Steps**:
1. The `TransitionSystem` already renders the circle wipe transition in its own `draw()` method
2. Remove `TransitionState.draw()` entirely — the transition visual is handled by `TransitionSystem`
3. If the game needs to render the underlying scene during transition, that's already happening because `Game.draw()` renders all systems including the scene render system

---

## Phase 5: Clean Up console.log Statements

**Current**: 22 `console.log`/`console.error`/`console.warn` scattered across production code.

**Steps**:
1. Remove or gate behind `debugSettings` in: `TransitionState.ts` (4 logs), `GoalSystem.ts` (1 log), `ReadyToStartState.ts` (1 log), `StateMachine.ts` (1 log), `game.ts` (1 log)
2. Keep `console.error` in error paths: `LevelManager.ts` (3), `createEntity.ts` (2), `AssetManager.ts` (2), `resolve-collision.ts` (1) — these are legitimate
3. Keep `console.warn` in `AudioSystem.ts` (1) and `utils.ts` (1) — these are legitimate
4. Consider creating a simple `Logger` utility with `debug()`, `info()`, `warn()`, `error()` methods that respect `debugSettings`

**Files affected**: `src/fsm/TransitionState.ts`, `src/fsm/ReadyToStartState.ts`, `src/fsm/StateMachine.ts`, `src/systems/GoalSystem.ts`, `src/game.ts`

---

## Phase 6: EntityManager Stringly-Typed Component Lookup

**Current**: `entityManager.getComponent(entity, "PositionComponent")` — component names are magic strings.

**Steps**:
1. Add a static `name` property to each component class (e.g., `PositionComponent.name = "PositionComponent"`)
2. Update all call sites to use `PositionComponent.name` instead of literal strings
3. This is a mechanical change but improves refactoring safety — renaming a component class will now cause compile errors instead of silent runtime failures

**Files affected**: All component files (add `static get name()`), all systems and FSM states that call `getComponent`, `hasComponent`, `queryEntities` with string arguments

---

## Phase 7: `PlayerMovementSystem` Event Subscription

**Current**: Subscribes to `mouseMove` in constructor. Systems holding event subscriptions can leak if not cleaned up.

**Steps**:
1. Add an `onDestroy()` or `dispose()` method to `System` base class
2. Have `PlayerMovementSystem` unsubscribe in `dispose()`
3. Call `system.dispose()` from `SystemManager` when systems are recreated (or add a cleanup path)
4. Alternatively: move mouse position tracking into the `InputSystem` and publish a `mousePosition` event that `PlayerMovementSystem` reads — but this adds complexity. The subscription leak is minor since systems aren't frequently recreated.

**Priority**: Low. Defer unless systems start being created/destroyed at runtime.

---

## Phase 8: `createEntityFromConfig` Switch Statement

**Current**: 206-line switch statement mapping component names to constructors. Every new component requires editing this file.

**Steps**:
1. This is a design choice, not strictly an anti-pattern. The switch is a reasonable factory for a game with ~30 component types.
2. Alternative: use a registry pattern where components register their factory function. Higher complexity, marginal benefit.
3. **Recommendation**: Leave as-is for now. If it becomes a pain point (e.g., during the emitter behavior refactor from `ROADMAP.md`), revisit.

---

## Execution Order

Run these phases in order — each phase should pass `pnpm tsc --noEmit` before moving to the next:

1. **Phase 1** — Kill singletons (ThemeSystem, ScoreSystem)
2. **Phase 2** — Extract FSM from GameStateSystem
3. **Phase 5** — Clean up console.log (low risk, mechanical)
4. **Phase 6** — Stringly-typed component names (mechanical, but many files)
5. **Phase 3** — Move entity creation out of FSM states (biggest structural change)
6. **Phase 4** — Fix TransitionState.draw() (small, but depends on Phase 3 understanding)
7. **Phase 7** — System event subscription cleanup (low priority)

Phases 8 is deferred.

---

## Verification

After each phase:
```
pnpm tsc --noEmit
pnpm build
```

After all phases:
- No `getInstance()` calls remain
- No FSM state creates/destroys entities directly
- No `console.log` in production code paths
- All component lookups use `ComponentClass.name` instead of string literals
- `GameStateSystem` is either removed or is a thin delegator

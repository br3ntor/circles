# ECS Purification — Final Cleanup Pass

> Created: 2026-05-18
> Goal: Eliminate all remaining ECS antipatterns, fix bugs, and clean up dead code for the highest quality structure.

---

## Progress Checklist

- [x] Phase 1: Critical Bugs
  - [x] 1a. Fix PlayingState collision event name
  - [x] 1b. Fix sound name mismatches
  - [x] 1c. Remove phantom HoveredComponent check
- [x] Phase 2: Move Service Files Out of `systems/`
  - [x] 2a. Move services to `src/managers/`
  - [x] 2b. Move ScoreCalculator to `src/lib/`
  - [x] 2c. Remove stale re-exports from `src/systems/index.ts`
  - [x] 2d. Create `src/managers/index.ts` barrel
  - [x] 2e. Update all import paths
- [x] Phase 3: Fix GameContext Naming
  - [x] 3a. Rename properties in `IGameContext` / `GameContext`
  - [x] 3b. Update all references
- [x] Phase 4: Remove `as any` Casts
  - [x] 4a. Fix `UIRenderSystem` fadeAlpha access
  - [x] 4b. Fix `createEntity` ColorSchemeName cast
  - [x] 4c. Leave acceptable casts alone
- [x] Phase 5: String → Class.name Lookups
- [x] Phase 6: Dead Code Removal
  - [x] 6a. Delete dead files
  - [x] 6b. ~~Delete dead components~~ (skipped — wired into entity factory)
  - [x] 6c. Remove dead `componentMap` in EntityManager
  - [x] 6d. Delete stale event classes
  - [x] 6e. Clean up unused utility functions
  - [x] 6f. Extract duplicate `formatTime()` to shared utility
- [x] Phase 7: Duplicate AudioContext Fix
- [x] Phase 8: Minor Cleanup
  - [x] 8a. Fix `MenuState.cleanupBackground` typing
  - [x] 8b. Remove `uiEntities` shadow in `State` base class
  - [x] 8c. Remove empty if blocks in TransitionState
  - [x] 8d. Remove stale comment in createEntity
  - [x] 8e. Fix `UIRenderSystem` double import of EmitterComponent
- [x] Phase 9: System.dispose() Subscriptions
- [x] Phase 10: Drawing in update() Methods

---

## Phase 1: Critical Bugs

### 1a. Fix PlayingState collision event name
- **File**: `src/fsm/PlayingState.ts:25`
- **Bug**: Subscribes to `"collision"` but `CollisionSystem` publishes `"collision-start"` — handler never fires
- **Fix**: Change `"collision"` → `"collision-start"` (line 25 and line 48 unsubscribe)
- **Note**: This means `scoreSystem.setTotalTime()` on line 91 is dead code. After fixing the event name, verify the collision handler logic still makes sense — `PlayerCollisionSystem` also subscribes to `"collision-start"` and already transitions to `"gameOver"`. Consider whether `PlayingState` needs its own collision handler at all, or if score tracking should be done in `PlayerCollisionSystem`.
- **TODO**: Refactor collision handling — `PlayingState` and `PlayerCollisionSystem` both subscribe to `"collision-start"` and both transition to `"gameOver"`. The `PlayingState` handler should likely be removed and score tracking moved to `PlayerCollisionSystem`.
  - **DONE**: Consolidated into `PlayerCollisionSystem`. It now owns the timer, plays the death sound, records score time, and transitions to gameOver. `PlayingState` reads elapsed time from the system for display.

### 1b. Fix sound name mismatches
- **File**: `src/config/game-config.ts:91-98` (config uses camelCase keys)
- **Publishers using wrong names**:
  - `src/fsm/PlayingState.ts:91` — `"player-death"` → `"playerDeath"`
  - `src/fsm/LevelCompleteState.ts:15` — `"level-complete"` → `"levelComplete"`
  - `src/fsm/PausedState.ts:58,63,136,139,148` — `"menu-select"` → `"menuSelect"`
  - `src/fsm/LeaderboardState.ts:114` — `"menu-select"` → `"menuSelect"`
- **Verify**: `src/fsm/MainMenuState.ts:38,141` already uses `"menuSelect"` (correct)

### 1c. Remove phantom HoveredComponent check
- **File**: `src/systems/UIRenderSystem.ts:109`
- **Bug**: `hasComponent(entity, "HoveredComponent")` — no `HoveredComponent` class exists, always returns false
- **Fix**: Remove the `isHovered` check and the yellow highlight/shadow logic that depends on it. If hover highlighting is desired, create a `HoveredComponent` tag and have `HoverSystem` add/remove it.

---

## Phase 2: Move Service Files Out of `systems/`

### 2a. Move services to `src/managers/`
- `src/systems/AudioManager.ts` → `src/managers/AudioManager.ts`
- `src/systems/ThemeManager.ts` → `src/managers/ThemeManager.ts`
- `src/systems/InputManager.ts` → `src/managers/InputManager.ts`
- `src/systems/TimeManager.ts` → `src/managers/TimeManager.ts`

### 2b. Move ScoreCalculator to `src/lib/`
- `src/systems/ScoreCalculator.ts` → `src/lib/ScoreCalculator.ts`

### 2c. Remove stale re-exports from `src/systems/index.ts`
- Remove `export * from "./AudioManager"` (and the other 4 service exports)

### 2d. Create `src/managers/index.ts` barrel
- Re-export all managers: `AssetManager`, `AudioManager`, `EntityManager`, `LevelManager`, `SystemManager`, `ThemeManager`, `InputManager`, `TimeManager`

### 2e. Update all import paths
- `src/core/GameContext.ts` — imports for Audio/Theme/Score
- `src/game.ts` — imports for all services
- `src/fsm/State.ts` — imports for Audio/Theme
- `src/systems/UIRenderSystem.ts` — imports for Audio/Theme
- `src/events/ThemeEvents.ts` — import for ThemeManager
- `src/entity-factories/createGuardian.ts` — import for ThemeManager

---

## Phase 3: Fix GameContext Naming

### 3a. Rename properties in `IGameContext` / `GameContext`
- `audioSystem` → `audioManager` (type is `AudioManager`)
- `themeSystem` → `themeManager` (type is `ThemeManager`)
- `scoreSystem` → `scoreCalculator` (type is `ScoreCalculator`)

### 3b. Update all references
- All FSM states via `this.context.audioSystem` → `this.context.audioManager`
- All FSM states via `this.context.themeSystem` → `this.context.themeManager` (note: `State.ts` already uses `this.themeManager` via local alias)
- `this.context.scoreSystem` → `this.context.scoreCalculator`
- All system references via `this.context.themeSystem` / `this.context.audioSystem`

---

## Phase 4: Remove `as any` Casts

### 4a. Fix `UIRenderSystem` fadeAlpha access
- **File**: `src/systems/UIRenderSystem.ts:219`
- **Current**: `(currentState as any).fadeAlpha`
- **Fix**: Add a `FadeOverlayProvider` interface with `fadeAlpha: number`, have `GameOverState` implement it, then cast to the interface instead of `any`.

### 4b. Fix `createEntity` ColorSchemeName cast
- **File**: `src/entity-factories/createEntity.ts:221`
- **Current**: `(config.colorSchemeName ?? "cosmic") as any`
- **Fix**: Ensure the `colorSchemeName` field in `AnimatedGradientComponentConfig` is typed as `ColorSchemeName` in `types.ts`, then cast with `as ColorSchemeName`.

### 4c. Leave acceptable casts alone
- `AudioManager.ts:20` and `AssetManager.ts:11` — `webkitAudioContext` Safari shim (industry standard)
- `EntityManager.ts:12` — dynamic module property access (necessary for barrel iteration)
- `SystemManager.ts:36` — generic system construction (documented workaround)

---

## Phase 5: String → Class.name Lookups

Replace all string literal component lookups with `ComponentClass.name`:

| File | Lines | Strings to fix |
|---|---|---|
| `src/fsm/PlayingState.ts` | 57, 82, 86 | `"TextComponent"`, `"PlayerTagComponent"` |
| `src/fsm/GameOverState.ts` | 92, 118, 129 | `"CollisionIndicatorComponent"`, `"TextComponent"` |
| `src/fsm/MainMenuState.ts` | 179, 195 | `"TextComponent"` |
| `src/fsm/PausedState.ts` | 38, 51 | `"TextComponent"` |
| `src/fsm/GameCompleteState.ts` | 125, 141 | `"TextComponent"` |
| `src/systems/PlayerCollisionSystem.ts` | 18, 22, 27, 31 | `"PlayerTagComponent"`, `"ParticleComponent"` |
| `src/entity-factories/createGuardian.ts` | 23 | `"PositionComponent"` |

---

## Phase 6: Dead Code Removal

### 6a. Delete dead files
- `src/fsm/LevelState.ts` — never imported or extended
- `src/types/` directory — empty

### 6b. Delete dead components
- `src/components/FollowMouseComponent.ts` — never used in any level config or system
- `src/components/EnemyTagComponent.ts` — never used in any level config or system
- `src/components/GuardianConvergeComponent.ts` — never used in any level config or system
- Remove from `components/index.ts` barrel and `createEntityFromConfig` switch cases

### 6c. Remove dead `componentMap` in EntityManager
- **File**: `src/managers/EntityManager.ts:10-16`
- `componentMap` is built at module scope but never referenced

### 6d. Delete stale event classes
- **File**: `src/events/AudioEvents.ts` — remove `StopMusicEvent`, `PauseMusicEvent`, `ResumeMusicEvent`, `StopAllSoundsEvent`, `ToggleMuteEvent`
- **File**: `src/events/GameEvents.ts` — remove `PauseGameEvent`
- **File**: `src/events/InputEvents.ts` — remove `RightClickEvent`, `ResizeStartEvent`, `ResizeEndEvent` (and their publishers in `InputManager.ts`)

### 6e. Clean up unused utility functions
- **File**: `src/lib/utils.ts` — remove `randInt`, `randomColor`, `getRandomColor`, `niceColor`, `balls`, `getHSL`, `getRandomX`, `getRandomY`, `randIntLow`, `getAverageValue`, `profile`, `resolve`

### 6f. Extract duplicate `formatTime()` to shared utility
- Duplicated in `PlayingState.ts:64-75` and `GameCompleteState.ts:149-160`
- Move to `src/lib/utils.ts` or `src/lib/ScoreCalculator.ts`

---

## Phase 7: Duplicate AudioContext Fix

- **File**: `src/managers/AssetManager.ts:10` creates its own `AudioContext`
- **File**: `src/systems/AudioManager.ts:19` creates another `AudioContext`
- **Fix**: `AssetManager` should accept an `AudioContext` parameter (from `AudioManager`) instead of creating its own, or `AudioManager` should own the single context and pass it to `AssetManager.loadSound()`.

---

## Phase 8: Minor Cleanup

### 8a. Fix `MenuState.cleanupBackground` typing
- **File**: `src/fsm/MenuState.ts:68`
- Change `entityManager: any` → `entityManager: EntityManager`

### 8b. Remove `uiEntities` shadow in `State` base class
- **File**: `src/fsm/State.ts:20` declares `uiEntities`
- **File**: `src/fsm/MenuState.ts:13` redeclares `uiEntities`
- Remove from `State.ts` since only `MenuState` and its subclasses use it

### 8c. Remove empty if blocks in TransitionState
- **File**: `src/fsm/TransitionState.ts:102-105`

### 8d. Remove stale comment in createEntity
- **File**: `src/entity-factories/createEntity.ts:44` — `// Import other components as needed`

### 8e. Fix `UIRenderSystem` double import of EmitterComponent
- **File**: `src/systems/DebugSystem.ts:9,13` — duplicate import

---

## Phase 9: System.dispose() Subscriptions

Systems that subscribe in constructors but never unsubscribe (no `dispose()` override):
- `HoverSystem` — subscribes to `"mouseMove"`
- `ClickableSystem` — subscribes to `"click"`
- `PlayerThemeSystem` — subscribes to `"themeChanged"`
- `UIRenderSystem` — subscribes to `"themeChanged"`, `"muteStateChanged"`
- `LightingSystem` — subscribes to `"collision-start"`
- `TransitionSystem` — subscribes to `"start-transition-in"`, `"start-transition-out"`

**Fix**: Add `dispose()` overrides that call `eventBus.unsubscribe()` for each subscription. This prevents stale handlers if systems are ever recreated.

---

## Phase 10: Drawing in update() Methods

- **File**: `src/fsm/PausedState.ts:120-123` — draws overlay in `update()`
- **File**: `src/fsm/GameCompleteState.ts:113-115` — draws overlay in `update()`

These states draw directly to canvas in their `update()` method. Options:
1. Move drawing to a component-driven approach (add a `FadeOverlayComponent` entity, let `UIRenderSystem` render it)
2. Keep the current approach but call it from `draw()` instead of `update()`
3. Accept it as pragmatic since FSM states own their UI lifecycle

**Chosen approach**: Option 2 — moved drawing to `draw()` overrides. Also wired up the FSM `draw()` call chain: `StateMachine.draw()` → `GameStateManager.draw()` → `Game.draw()`, so FSM states can render overlays on top of ECS systems.

---

## Execution Order

1. **Phase 1** — Fix critical bugs (smallest diff, highest impact)
2. **Phase 2** — Move service files (mechanical rename, high clarity)
3. **Phase 3** — Fix GameContext naming (depends on Phase 2)
4. **Phase 4** — Remove `as any` casts (self-contained)
5. **Phase 5** — String → Class.name lookups (mechanical, low risk)
6. **Phase 6** — Dead code removal (independent, reduces noise)
7. **Phase 7** — AudioContext dedup (moderate refactor)
8. **Phase 8** — Minor cleanup (batch of small fixes)
9. **Phase 9** — System.dispose() subscriptions (moderate, good hygiene)
10. **Phase 10** — Drawing in update() (optional, design decision)

Run `pnpm tsc --noEmit` after each phase.

---

## Project Name Suggestion

Current name: "circles" (per Vite `base: "/circles/"`)

Possible renames to reflect the gameplay (dodge particles to reach a portal):
- **Orbit** — references the guardian orbiting behavior and the circular aesthetic
- **Radiant** — references the lighting/collision flash effects
- **Drift** — references the mouse-follow movement mechanic
- **Concentric** — references the circle-based visual language

Or keep "Circles" — it's clean and matches the minimalist design.
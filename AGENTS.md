# Canvas Game — Agent Instructions

## Commands

```
pnpm dev          # Start Vite dev server (opens browser automatically)
pnpm build        # Build to dist/ (GitHub Pages deploy target)
pnpm preview      # Preview production build locally
pnpm tsc --noEmit # Type-check (no build tool does this automatically)
```

- Package manager: **pnpm** (lockfile present). Do not use npm or yarn.
- No lint, test, or formatter configured — `pnpm tsc --noEmit` is the only verification step.

## Architecture

This is an **Entity-Component-System** game engine, not the legacy FSM architecture described in `README.md` (that note is stale).

- **Entry**: `src/index.ts` → `new Game().init()`
- **Game loop**: `Game.animate()` → `Game.update()` (logic systems) → `Game.draw()` (render systems)
- **Systems**: `src/systems/` — all extend `System` base class, registered in `ALL_SYSTEMS` array in `src/systems/index.ts`
- **Components**: `src/components/` — plain data classes (no logic), all have `static get name()`
- **Managers**: `src/managers/` — EntityManager, AssetManager, LevelManager, SystemManager
- **Core**: `src/core/` — EventBus (event-driven communication), GameContext, SystemContext, GameStateManager
- **FSM**: `src/fsm/` — still used for game state management (mainMenu, playing, paused, gameOver, transition)
- **Wall subdirs**: `src/systems/wall/` and `src/components/wall/` — wall behavior variants
- **Config**: `src/config/` — game-config.ts, color-schemes.ts, debug-settings.ts, ecs/ (level-configs.ts, types.ts)
- **Events**: `src/events/` — typed event classes published/subscribed via EventBus
- **Lib**: `src/lib/` — Logger (debug/info/warn/error), Vector2, Quadtree, resolve-collision, utils

### System categories

- **Logic systems** (updated in `Game.update()`): all systems minus render systems and transition system
- **Render systems** (drawn in `Game.draw()`): `RenderSystem`, `UIRenderSystem`
- **Transition system**: updates even when game is frozen (level transitions)
- **Debug system**: separate update/draw path, reads collision system for visualizations

### Key patterns

- Systems are **stateless** — they query entities via EntityManager, don't hold game state
- EventBus decouples systems (e.g., `ChangeStateEvent`, `ResizeEvent`, `toggleMute`)
- `PersistentUIComponent` entities survive level transitions (sound icon, theme toggle)
- `Game.freezeSimulation()` / `unfreezeSimulation()` pauses all logic but keeps transitions running

## Code conventions

- **Naming**: `FooComponent`, `FooSystem`, `IFoo`, `FooEvent`
- **Imports**: libraries → absolute → relative, grouped barrel imports: `import { A, B } from "./components"`
- **Style**: semicolons, 2-space indent
- **TypeScript**: `strict: true`, `experimentalDecorators: true`, `noUnusedLocals: true`, `noUnusedParameters: false`
- **Avoid**: `@ts-ignore`, top-level `try/catch`

## Deployment

- GitHub Pages via `.github/workflows/deploy.yml`
- Vite `base: "/circles/"` — deploy path is `/circles/`
- Deploy triggers on push to `master`, uses Node 20 + pnpm
- Build output: `dist/`

## Gotchas

- `plan_archives/` contains outdated refactoring plans — ignored by git, ignore unless researching historical decisions
- `Notes.md` is ignored by git — scratchpad, not authoritative
- Resize logic only runs in select FSM states (code in state classes, not centralized)
- `SystemManager.initSystems()` has name-based special casing for `UIRenderSystem` and `DebugSystem` — don't add more without understanding the pattern
- No `getInstance()` calls remain (all singletons were removed)
- All component lookups use `ComponentClass.name` instead of string literals
- `createEntityFromConfig` has switch cases for all 36 components — adding a new component requires adding a case there

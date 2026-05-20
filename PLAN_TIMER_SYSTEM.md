# TimerSystem Extraction Plan

> Goal: Extract gameplay timer from `PlayerCollisionSystem` into a dedicated `TimerSystem`, restoring clean separation of concerns.

---

## New File

### `src/systems/TimerSystem.ts`

- Extends `System`
- Owns a `Timer` field (from `src/lib/Timer.ts`)
- `startTimer()` — creates a fresh `Timer`
- `getElapsedTime()` — delegates to `timer.getElapsedTime()`
- No `update()`, no `draw()`, no event subscriptions — purely passive, always current via `performance.now()`

---

## Wiring (same pattern as other special-cased systems)

### `src/systems/index.ts`
- Add `export * from "./TimerSystem"` to the barrel exports
- Add `import { TimerSystem } from "./TimerSystem"` to the imports
- Add `TimerSystem` to the `ALL_SYSTEMS` array

### `src/managers/SystemManager.ts`
- Import `TimerSystem` from `"../systems"`
- Add `public timerSystem: TimerSystem | undefined` property
- Add `instanceof TimerSystem` check in `initSystems()` to capture the reference

### `src/game.ts`
- Add `import { TimerSystem }` to the systems import
- Add `getTimerSystem()` getter method returning `this.systemManager?.timerSystem`

---

## Changes to Existing Files

### `src/systems/PlayerCollisionSystem.ts`
- Remove `Timer` import
- Remove `private timer = new Timer()` field
- Remove `startTimer()` method
- Remove `getElapsedTime()` method
- Collision handler simplified: just detect player-vs-particle, play death sound, publish `changeState → gameOver`
- No score recording — that moves to `PlayingState`

### `src/fsm/PlayingState.ts`
- Add `getTimerSystem()` calls:
  - `enter()`: call `this.game.getTimerSystem()?.startTimer()`
  - `update()`: read `this.game.getTimerSystem()?.getElapsedTime() ?? 0` for timer display
  - `exit()`: call `this.context.scoreCalculator.setTotalTime(this.game.getTimerSystem()?.getElapsedTime() ?? 0)` to record final time before state transitions

---

## Responsibility Summary

| Component | Responsibility |
|-----------|---------------|
| `TimerSystem` | Owns timer data, exposes `startTimer()` / `getElapsedTime()` |
| `PlayingState` | Controls timer lifecycle (start on enter, record on exit), owns timer display entity |
| `PlayerCollisionSystem` | Pure collision detection + sound + state transition. No timer knowledge. |

---

## Verification

Run `pnpm tsc --noEmit` after implementation.

# canvas-game development guidelines

## Commands

- Run dev server: `pnpm dev`
- Build: `pnpm build`
- Preview: `pnpm preview`
- Type checking: `pnpm tsc --noEmit`

## Code style

### Imports

- Import order: libraries, absolute paths, relative paths
- Grouped imports:
  `import { Component1, Component2 } from "./components";`

### Naming

- Components: `HealthComponent`
- Systems: `RenderSystem`
- Interfaces: `IComponent`
- Events: `PlayerCollisionEvent`

### Formatting

- Use semicolons.
- Use a 2-space indentation.

### Types

- Use TypeScript with `strict: true` (see `tsconfig.json`).
- Avoid `@ts-ignore`.

### Architecture

- ECS-based: Entities, Components, Systems.
- Event-driven with an `EventBus`.
- Systems should be stateless.

### Error handling

- Handle errors locally.
- Avoid top-level `try/catch`.

# Refactoring Plan: Decoupling Input and Hover Logic

This plan outlines the steps to refactor the input handling, separating the hover logic from the clickable logic for a cleaner, more efficient, and more scalable ECS architecture.

## Todo List

- [x] Create `HoveredComponent.ts` to act as a tag for hovered entities.
- [ ] Refactor `ClickableSystem.ts` to only handle click events.
- [ ] Create a new `HoverSystem.ts` to manage hover state.
- [ ] Integrate the new `HoverSystem` into the main game loop.
- [ ] Update rendering logic to use the `HoveredComponent` for visual feedback.
- [ ] Clean up any unused code or components.

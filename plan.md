# Plan: Clickable Text UI for Main Menu

This plan outlines the steps to implement clickable text UI for the main menu, including hover effects and click handling.

## 1. Create a `ClickableSystem`

We'll create a new system to handle the logic for clickable entities. This system will:

- Detect mouse position.
- Check for collisions between the mouse and entities with a `ClickableComponent` and a `BoundingBoxComponent`.
- Handle hover and click events.

## 2. Update `MainMenuState`

We'll modify the `MainMenuState` to:

- Create clickable text entities for each menu option.
- Add the `ClickableSystem` to the state's systems.

## 3. Refine and Test

We'll test the implementation to ensure that:

- Hovering over a menu option changes its color.
- Clicking a menu option triggers the correct action.
- The new mouse-based navigation works seamlessly with the existing keyboard navigation.

# Project Roadmap

This document outlines the future plans and desired features for the game.

## High-Level Goals

- [ ] **MVP Definition**: Complete a basic set of levels and evaluate what else is needed for a minimum viable product.

## Gameplay Enhancements

- [x] **Re-enable Particle Patterns**: Restore the `createSpiralPattern`, `createStarPattern`, `createCirclePattern`, `createWavePattern`, and `createOrbitPattern` functions in `src/game-objects.ts` to enable more complex and visually interesting levels.
- [x] **Points System**: Implement a scoring system based on the speed of level completion.
- [ ] **Player Abilities/Power-ups**: Add special abilities for the player, such as a temporary speed boost or invisibility.
- [ ] **Enhanced Guardian-Particle Interactions**: Make guardian collisions with particles more dynamic, causing different effects beyond just lighting up.
- [ ] **Life System**: Implement a life system to track player lives.
- [ ] **Configurable Guardian Behaviors**: Implement a system to add a variety of behaviors to guardians, similar to the particle behavior system.
  - [ ] **Movement Patterns**: Add different movement patterns (e.g., clockwise, counter-clockwise, custom paths).
  - [ ] **Collision Logic**: Allow guardians to have configurable collision (e.g., collide with particles, ignore them).
  - [ ] **Starting Formations**: Create different starting patterns for guardians.
  - [ ] **Particle Size Animation**: Add particle behaviors for growing or shrinking in size over time or on events.
  - [ ] **Delayed Particle Movement**: For one or more particles in a static pattern to trigger off domino effect.
- [ ] **Advanced Obstacles**: Introduce more complex obstacles between the player and the goal.
- [ ] **Static Guardians**: Guardians that can have behaviors like bouncing particles off, sucking them in and spitting them out, or teleporting them.

- [ ] **Conditionally apply `wallOffset` in `RandomPattern`**: The `wallOffset` should not be applied when generating particles for the main menu.

## UI/UX Improvements

- [x] **Start Screen**: Create a dedicated start screen for the game.
- [ ] **Heads-Up Display (HUD)**:
  - [ ] Display the current level number.
  - [ ] Show the player's remaining lives.
- [ ] **Level Transition Display**: Show the level number in the center of the screen during the transition animation.
- [x] **Configurable Color Schemes**: Implement a system for defining and switching between different color palettes for the game.

## Game Modes

- [ ] **Survival Mode**: A time-based mode where the player must dodge an ever-increasing number of particles for as long as possible. I was thinking more about this, could add zones for extra points, stay in the center most zone for points, concentric circles for point ranges. Oh another idea, points for dodgeing the particles, or bonus points if u dodge them and they are really close. Oh Slow motion, and zoom in when the partcile is going to pass by really close.
- [ ] **Acceleration Mode**: A variation of the standard level-based game where the speed of all game elements (player, particles, etc.) increases with each completed level.

## Features

- [ ] **High Score Scoreboard**: Add a persistent high score board. (Backend can be implemented later).
- [ ] **Discord Integration**: Allow users to sign in with Discord to use their avatar in-game.

## Level Design

- [ ] **Add More Levels**: With the restored particle patterns, design and implement a variety of new levels that challenge the player in different ways.

## Code Refactoring

- [x] **Split `game-objects.ts`**: Refactor the monolithic `src/game-objects.ts` file into smaller, more focused modules (e.g., `player.ts`, `particle.ts`, `guardian.ts`, etc.) to improve code navigation and maintainability.
- [x] **Review Collision Detection**: Investigate collision detection functions to ensure they follow a consistent and efficient pattern.
- [ ] **Make `globalPatternBehaviors` truly global**: The `globalPatternBehaviors` property in `LevelConfig` currently only applies to particles created by the older pattern system. This should be refactored to apply to all particles, including those created by emitters, to create a more consistent and predictable system.

## Architectural & Systems Improvements (Future Considerations)

- [x] **UI Management System**: Create a dedicated `UIManager` to handle rendering and input for all UI elements (HUD, menus, etc.) to keep UI logic separate from game logic.
- [ ] **Advanced Particle Lighting System**: Enhance the particle lighting system to be more configurable, allowing for different behaviors and animated light patterns.
- [ ] **Centralized Event System (Event Bus)**: Implement an event bus to decouple systems. This allows objects to communicate through events (e.g., `PLAYER_DIED`, `LEVEL_COMPLETE`) without direct dependencies, making the codebase more modular and easier to extend.
- [x] **Robust Input Handler**: Develop a central `InputManager` to process raw browser inputs (keyboard, mouse) and translate them into game-specific actions, simplifying input handling throughout the application.
- [x] **Audio Manager**: Create a simple `AudioManager` to control loading and playback of sound effects and music, centralizing all audio-related functionality.
  - [x] Implement sound effects for key game events (e.g., particle collision, level complete, player death).
- [ ] **Decouple Particle Creation with Emitters**: Refactor the particle creation logic by introducing a unified "Emitter" system. This decouples the `ParticleSystem` from the specific creation logic, making the architecture more modular and flexible.
  - [x] **Unified Stream Emitter**: Refactor `ContinuousPointEmitter` and `GunEmitter` into a single, configurable `UnifiedEmitter` for creating continuous streams of particles.
  - [ ] **Pattern Burst Emitter**: Create a `PatternEmitter` to replace the legacy `ParticlePattern` factories, allowing for instant "bursts" of particles in predefined shapes.
  - [ ] **Attach Emitters to Game Objects**: Allow emitters to be attached to other game objects, like guardians, to enable dynamic effects like shooting.
  - [ ] **Emitter Behaviors**: Implement a behavior system for emitters themselves (e.g., `SweepBehavior`, `PulseBehavior`) to create dynamic and evolving particle effects, moving towards a more compositional, ECS-like architecture.
- [ ] **Runtime Debug Panel**: Create a debug panel to modify patterns and behaviors at runtime.
- [ ] **Dynamic Behavior Chaining**: Allow behaviors to be chained or stacked dynamically at runtime for more complex interactions.
- [x] **Dynamic Particle Density**: Create a function to generate a number of particles based on a given ball density formula, allowing levels to adapt to varying screen sizes.

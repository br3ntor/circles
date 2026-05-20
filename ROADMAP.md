# Project Roadmap

This document outlines the future plans and desired features for the game.

## High-Level Goals

- [ ] **MVP Definition**: Complete a basic set of levels and evaluate what else is needed for a minimum viable product.

## Gameplay Enhancements

- [ ] **Life System**: Implement a life system to track player lives.
- [ ] **Enhanced Guardian-Particle Interactions**: Make guardian collisions with particles more dynamic, causing different effects beyond just lighting up.
- [ ] **Configurable Guardian Behaviors**: Implement a system to add a variety of behaviors to guardians, similar to the particle behavior system.
  - [ ] **Movement Patterns**: Add different movement patterns (e.g., clockwise, counter-clockwise, custom paths).
  - [ ] **Collision Logic**: Allow guardians to have configurable collision (e.g., collide with particles, ignore them).
  - [ ] **Starting Formations**: Create different starting patterns for guardians.
- [ ] **Particle Size Animation**: Add particle behaviors for growing or shrinking in size over time or on events.
- [ ] **Delayed Particle Movement**: For one or more particles in a static pattern to trigger off domino effect.
- [ ] **Static Guardians**: Guardians that can have behaviors like bouncing particles off, sucking them in and spitting them out, or teleporting them.
- [ ] **Conditionally apply `wallOffset` in `RandomPattern`**: The `wallOffset` should not be applied when generating particles for the main menu.
- [ ] **Cool Particle Sounds**: Sounds based off of size and or pentatonic stuff.
- [ ] **Player Abilities/Power-ups**: Add special abilities for the player, such as a temporary speed boost or invisibility.

## UI/UX Improvements

- [x] **Start Screen**: Create a dedicated start screen for the game.
- [x] **Configurable Color Schemes**: Implement a system for defining and switching between different color palettes for the game.
- [ ] **Heads-Up Display (HUD)**:
  - [ ] Display the current level number.
  - [ ] Show the player's remaining lives.
- [ ] **Level Transition Display**: Show the level number in the center of the screen during the transition animation.
- [ ] **High Score Scoreboard**: Add a persistent high score board. (Backend can be implemented later).

## Game Modes

- [ ] **Survival Mode**: A time-based mode where the player must dodge an ever-increasing number of particles for as long as possible.
- [ ] **Acceleration Mode**: A variation of the standard level-based game where the speed of all game elements (player, particles, etc.) increases with each completed level.

## Level Design

- [ ] **Add More Levels**: Design and implement a variety of new levels that challenge the player in different ways.

## Emitter Behaviors

- [ ] **Design the `EmitterBehavior` System**: Create a new type of behavior that modifies the properties of an emitter over time.
- [ ] **Implement Initial Emitter Behaviors**:
  - [ ] **`SweepBehavior`**: Modifies the emitter's `angle` over time, creating a sweeping arc of particles.
  - [ ] **`PulseBehavior`**: Varies the emitter's `rate` over time, creating a pulsing or bursting effect.
  - [ ] **`PathBehavior`**: Moves the emitter's `position` along a predefined path.
- [ ] **Attach Emitters to Game Objects**: Allow emitters to be attached to other game objects, like guardians, to enable dynamic effects like shooting.

## Sound

- [x] **Audio Manager**: Centralized audio loading and playback.
- [ ] **Sound effects for game events**: Implement sounds for particle collision, level complete, player death, etc.

## Architectural & Systems Improvements

- [ ] **Advanced Particle Lighting System**: Enhance the particle lighting system to be more configurable, allowing for different behaviors and animated light patterns.
- [x] **Robust Input Handler**: Central `InputManager` for keyboard, mouse, resize, visibility.
- [x] **Dynamic Particle Density**: Particle count adapts to screen size (Random Pattern).
- [x] **Runtime Debug Panel**: Debug visualizations, metrics, emitter controls.
- [ ] **Make `globalPatternBehaviors` truly global**: Should apply to all particles including those from emitters.
- [ ] **Dynamic Behavior Chaining**: Allow behaviors to be chained or stacked dynamically at runtime.
- [ ] **Debug panel enhancements**:
  - [ ] Time Scale Control slider.
  - [ ] Manual Particle Spawning at mouse cursor.
  - [ ] Level Selection dropdown.

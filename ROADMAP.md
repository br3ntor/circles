# Project Roadmap

This document outlines the future plans and desired features for the game.

## High-Level Goals

- [ ] **MVP Definition**: Complete a basic set of levels and evaluate what else is needed for a minimum viable product.

## Gameplay Enhancements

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
- [ ] **Cool Particle Sounds** Sounds based off of size and or pentatonic stuff

## UI/UX Improvements

- [x] **Start Screen**: Create a dedicated start screen for the game.
- [x] **Configurable Color Schemes**: Implement a system for defining and switching between different color palettes for the game.
- [ ] **Heads-Up Display (HUD)**:
  - [ ] Display the current level number.
  - [ ] Show the player's remaining lives.
- [ ] **Level Transition Display**: Show the level number in the center of the screen during the transition animation.

## Game Modes

- [ ] **Survival Mode**: A time-based mode where the player must dodge an ever-increasing number of particles for as long as possible. I was thinking more about this, could add zones for extra points, stay in the center most zone for points, concentric circles for point ranges. Oh another idea, points for dodgeing the particles, or bonus points if u dodge them and they are really close. Oh Slow motion, and zoom in when the partcile is going to pass by really close.
- [ ] **Acceleration Mode**: A variation of the standard level-based game where the speed of all game elements (player, particles, etc.) increases with each completed level.

## Features

- [ ] **High Score Scoreboard**: Add a persistent high score board. (Backend can be implemented later).
- [ ] **Discord Integration**: Allow users to sign in with Discord to use their avatar in-game.

## Level Design

- [ ] **Add More Levels**: With the restored particle patterns, design and implement a variety of new levels that challenge the player in different ways.

## Architectural & Systems Improvements (Future Considerations)

- [ ] **Advanced Particle Lighting System**: Enhance the particle lighting system to be more configurable, allowing for different behaviors and animated light patterns.
- [x] **Robust Input Handler**: Develop a central `InputManager` to process raw browser inputs (keyboard, mouse) and translate them into game-specific actions, simplifying input handling throughout the application.
- [x] **Audio Manager**: Create a simple `AudioManager` to control loading and playback of sound effects and music, centralizing all audio-related functionality.
  - [ ] Implement sound effects for key game events (e.g., particle collision, level complete, player death).
- [x] **Dynamic Particle Density**: Create a function to generate a number of particles based on a given ball density formula, allowing levels to adapt to varying screen sizes. (Only implemented for the Random Pattern)

## Architectural Evolution: From Refactor to ECS

This section consolidates the `REFACTORING_PLAN.md` and `EMITTER_SYSTEM_PLAN.md` into a single, coherent strategy.

### Phase 1: Emitter System Refactor (Complete)

This phase focused on decoupling the particle creation logic from the core game systems by introducing a unified emitter architecture.

- [x] **Decouple Particle Creation with Emitters**: Refactored the particle creation logic by introducing a unified "Emitter" system.
- [x] **Unified Stream Emitter**: Refactored `ContinuousPointEmitter` and `GunEmitter` into a single, configurable `ParticleEmitter` for creating continuous streams of particles.
- [x] **Pattern Burst Emitter**: Created a `PatternEmitter` to replace the legacy `ParticlePattern` factories, allowing for instant "bursts" of particles in predefined shapes.
- [x] **Deprecate Old Pattern System**: The old `ParticlePattern` classes are now replaced by the `PatternEmitter` and can be removed.

### Phase 2: Innovate with Emitter Behaviors (In Progress)

With a clean foundation, this phase focuses on introducing a new layer of dynamic behavior to the system.

- [ ] **Design the `EmitterBehavior` System**: Create a new type of behavior that modifies the properties of an emitter over time.
  - [ ] Define an `EmitterBehavior` interface in a new file, `src/emitter-behaviors/types.ts`.
  - [ ] Create a `BehaviorManager` for emitters or extend the existing one to handle both particle and emitter behaviors.
  - [ ] Update the `ParticleEmitter`'s `update` loop to apply its behaviors each frame.
- [ ] **Implement Initial Emitter Behaviors**:
  - [ ] **`SweepBehavior`**: Modifies the emitter's `angle` over time, creating a sweeping arc of particles.
  - [ ] **`PulseBehavior`**: Varies the emitter's `rate` over time, creating a pulsing or bursting effect.
  - [ ] **`PathBehavior`**: Moves the emitter's `position` along a predefined path.
- [ ] **Attach Emitters to Game Objects**: Allow emitters to be attached to other game objects, like guardians, to enable dynamic effects like shooting.

### Phase 3: Architect for the Future (Strategic Goal: ECS)

This step focuses on evolving the underlying architecture to prevent future conflicts and unlock maximum flexibility.

- [ ] **Centralized Event System (Event Bus)**: Implement an event bus to decouple systems. This allows objects to communicate through events (e.g., `PLAYER_DIED`, `LEVEL_COMPLETE`) without direct dependencies, making the codebase more modular and easier to extend.
- [ ] **Plan a gradual migration towards an Entity-Component-System (ECS) architecture.**
- [ ] **Introduce New Capabilities (Creative Goal: Physics-Based Logic)**: With an ECS-like structure in place, we can easily introduce entirely new types of logic.

### Other Refactoring Tasks

- [ ] **Make `globalPatternBehaviors` truly global**: The `globalPatternBehaviors` property in `LevelConfig` currently only applies to particles created by the older pattern system. This should be refactored to apply to all particles, including those created by emitters, to create a more consistent and predictable system.
- [x] **Runtime Debug Panel**: Create a debug panel to modify patterns and behaviors at runtime.
  - [x] Implement debug visualizations (velocity vectors, quadtree bounds).
  - [x] Display key metrics (FPS, particle count, collision passes).
  - [x] Add runtime controls for emitters (emit rate, particle lifetime).
  - [ ] **Time Scale Control**: Add a slider to control the game's time scale.
  - [ ] **Manual Particle Spawning**: Add a button to spawn a single particle at the mouse cursor's location.
  - [ ] **Behavior-Specific Controls**: Add controls for specific particle behaviors (e.g., orbit strength, collision repulsion).
  - [ ] **Level Selection**: Add a dropdown to switch between game levels on the fly.
- [ ] **Dynamic Behavior Chaining**: Allow behaviors to be chained or stacked dynamically at runtime for more complex interactions.

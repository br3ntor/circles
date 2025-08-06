# Circles

A minimalist canvas game built from scratch with TypeScript, where the objective is to navigate a player-controlled circle through a field of hazardous particles to reach a portal on the other side of the screen.

## Tech Stack

- **TypeScript**
- **HTML Canvas**
- **Vite** for development and builds

## Architecture

The game is built using a custom-made engine with a focus on modularity and extensibility. The architecture is centered around a few key concepts:

- **Game Loop:** The core of the game is a classic game loop that updates the game state and renders the scene on each frame.
- **State Machine:** A finite state machine (FSM) manages the different game states (e.g., Main Menu, Playing, Game Over), ensuring a clean separation of concerns between different parts of the game.
- **Manager Classes:** A collection of manager classes handle specific aspects of the game:
  - `Renderer`: Responsible for drawing all game objects on the canvas.
  - `InputManager`: Handles user input from the keyboard and mouse.
  - `CollisionManager`: Detects and resolves collisions between game objects.
  - `ParticleManager`: Manages the lifecycle of all particles.
  - `LevelManager`: Loads and manages the different game levels.
  - And others for sound, UI, and more.
- **Particle System:** The particle system is a key feature of the game. It's composed of:
  - **Emitters:** Responsible for creating particles with specific properties (e.g., position, velocity, color).
  - **Behaviors:** Reusable modules that define how particles move and interact with the world. This allows for complex and varied particle patterns.
- **Future Direction (ECS):** The long-term architectural goal is to migrate towards an Entity-Component-System (ECS) architecture. This will further improve modularity, performance, and flexibility, making it easier to add new features and gameplay mechanics.

## Project Structure

The project is organized into the following main directories:

- `src/`: Contains all the TypeScript source code for the game.
  - `config/`: Game configuration files.
  - `fsm/`: The finite state machine implementation.
  - `game-objects/`: Definitions for all game objects (Player, Particle, etc.).
  - `lib/`: Utility functions and data structures.
  - `managers/`: The various manager classes.
  - `particle-behaviors/`: The different particle behaviors.
  - `particle-emitters/`: The particle emitter implementations.
  - `particle-patterns/`: The particle pattern implementations.
- `public/`: Contains static assets like sounds and images.

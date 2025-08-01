# Audio Bug Fixes

- [ ] **Correct the resume order in `game.ts`**: Modify the `resume()` method to call `this.soundManager.resumeAllSounds()` _before_ `this.stateMachine.currentState.selectOption()`.
- [ ] **Resume music in `PlayingState`**: Add logic to the `enter()` method in `PlayingState.ts` to resume the currently playing music track.

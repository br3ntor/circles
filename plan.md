# Leaderboard Styling Refactor Plan

The goal of this refactor is to update the leaderboard's visual style to match the main menu, using `game-config.ts` as the single source of truth for styling information.

## 1. Update `game-config.ts`

Add new style properties to the `ui` object for the leaderboard. This will centralize styling and make it consistent with the rest of the application.

```typescript
// src/config/game-config.ts

export const gameConfig = {
  // ... other properties
  ui: {
    // ... other ui properties
    leaderboard: {
      titleFont: "100px Arial",
      titleColor: "#FFFFFF",
      entryFont: "30px Arial",
      returnFont: "20px Arial",
    },
  },
  // ... other properties
};
```

## 2. Refactor `LeaderboardState.ts`

Modify `LeaderboardState.ts` to use the new styles from `game-config.ts` and apply the `AnimatedGradientComponent` to the title.

- Import `gameConfig`.
- Use `gameConfig.ui.leaderboard` for font styles.
- Add `AnimatedGradientComponent` to the title entity.
- Use theme colors for text elements.

```typescript
// src/fsm/LeaderboardState.ts

// ... imports
import { gameConfig } from "../config/game-config";
import { AnimatedGradientComponent } from "../components/AnimatedGradientComponent";
import { ThemeSystem } from "../systems/ThemeSystem";

// ... in enter() method

// Title
// ...
this.entityManager.addComponent(
  title,
  new TextComponent(
    "Leaderboard",
    gameConfig.ui.leaderboard.titleFont,
    gameConfig.ui.leaderboard.titleColor,
    "center",
    undefined,
    6 // shadowBlur
  )
);
this.entityManager.addComponent(title, new AnimatedGradientComponent());

// Leaderboard Entries
const theme = ThemeSystem.getInstance().getCurrentTheme();
const primaryColor = gameConfig.theme[theme].primary;

this.leaderboard.forEach((entry, index) => {
  // ...
  this.entityManager.addComponent(
    entity,
    new TextComponent(
      `${entry.name}: ${entry.score}`,
      gameConfig.ui.leaderboard.entryFont,
      primaryColor
    )
  );
  // ...
});

// Return Text
// ...
this.entityManager.addComponent(
  returnText,
  new TextComponent(
    "Press Enter to return",
    gameConfig.ui.leaderboard.returnFont,
    primaryColor
  )
);
// ...
```

## 3. Switch to Code Mode

After approval of this plan, I will switch to "code" mode to implement the changes.

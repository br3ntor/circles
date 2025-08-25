export const gameConfig = {
  // useRandomLevelForMainMenu: false,
  debug: {
    showBoundingBoxes: false,
  },
  player: {
    radius: 30,
  },
  goal: {
    radius: 50,
  },
  guardians: {
    count: 6,
    radius: 50, // Guardian body radius
    orbitRadius: 200, // Distance from goal
    speed: 0.5,
    convergenceSpeed: 100,
    openSpeed: 100,
    closeSpeed: 100,
  },
  transitions: {
    speed: 1500, // Pixels per second
  },
  theme: {
    defaultTheme: "dark",
    light: {
      background: "#f3f3f3ff",
      player: "#1A1A1A",
      wall: "#1A1A1A",
      goal: "#1A1A1A",
      primary: "#1A1A1A",
      muted: "#888888",
      shadow: "rgba(0, 0, 0, 0.5)",
      pause: "rgba(255, 255, 255, 0.8)",
      particle: {
        initialOpacity: 0.9,
        collisionOpacity: 0.2,
        fadeSpeed: 1.05,
      },
    },
    dark: {
      background: "#0c0c0cff",
      player: "#DEDEDE",
      wall: "#DEDEDE",
      goal: "#DEDEDE",
      primary: "#DEDEDE",
      muted: "#888888",
      shadow: "rgba(255, 255, 255, 0.5)",
      pause: "rgba(0, 0, 0, 0.5)",
      particle: {
        initialOpacity: 0.3,
        collisionOpacity: 0.8,
        fadeSpeed: 0.95,
      },
    },
  },
  ui: {
    startMessage: "Click the white circle or press space bar to start the game",
    startFont: "26px Arial",
    gameOverFont: "100px 'Times New Roman'",
    restartFont: "24px 'Times New Roman'",
    timerFont:
      "64px Consolas, Monaco, 'Lucida Console', 'Courier New', monospace",
    finalScoreWinFont: "72px Arial",
    finalScoreWinColor: "green",
    finalScoreDetailFont:
      "32px Consolas, Monaco, 'Lucida Console', 'Courier New', monospace",
    finalScoreOverlayColor: "rgba(0, 0, 0, 0.7)",
    soundIcon: {
      x: 50,
      y: 40,
      width: 40,
      height: 40,
      light: {
        on: "icons/volume-2-b.png",
        off: "icons/volume-x-b.png",
      },
      dark: {
        on: "icons/volume-2-w.png",
        off: "icons/volume-x-w.png",
      },
    },
    themeIcon: {
      x: 50,
      y: 100,
      width: 40,
      height: 40,
      light: "icons/moon.png",
      dark: "icons/sun.png",
    },
    sounds: {
      level1: "sounds/Half-Life02.mp3",
      level2: "sounds/Half-Life19.mp3",
      playerDeath: "sounds/squeaky.ogg",
      particleCollision: "sounds/match-ready.ogg",
      levelComplete: "sounds/cow_moo_1.ogg",
      menuSelect: "sounds/wpn_select.wav",
    },
    leaderboard: {
      titleFont: "100px Arial",
      entryFont: "30px Arial",
      returnFont: "20px Arial",
    },
  },
};

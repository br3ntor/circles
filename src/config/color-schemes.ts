export const colorSchemes = {
  // existing schemes...
  cosmic: [
    "hsl(240, 60%, 60%)",
    "hsl(270, 70%, 65%)",
    "hsl(300, 80%, 75%)",
    "hsl(180, 50%, 70%)",
  ],
  neon: [
    "hsl(120, 100%, 75%)",
    "hsl(60, 100%, 80%)",
    "hsl(300, 100%, 80%)",
    "hsl(180, 100%, 75%)",
  ],
  sunset: [
    "hsl(15, 85%, 70%)",
    "hsl(340, 90%, 75%)",
    "hsl(45, 90%, 80%)",
    "hsl(320, 80%, 70%)",
  ],
  aurora: [
    "hsl(200, 80%, 75%)",
    "hsl(140, 70%, 70%)",
    "hsl(280, 85%, 75%)",
    "hsl(30, 80%, 75%)",
  ],
  electric: [
    "hsl(195, 100%, 70%)",
    "hsl(85, 90%, 75%)",
    "hsl(285, 95%, 75%)",
    "hsl(345, 100%, 75%)",
  ],
  nocturne: [
    "hsl(210, 100%, 65%)",
    "hsl(280, 100%, 70%)",
    "hsl(160, 100%, 60%)",
    "hsl(20, 100%, 65%)",
  ],
  synthwave: [
    "hsl(320, 100%, 70%)",
    "hsl(260, 100%, 70%)",
    "hsl(200, 100%, 65%)",
    "hsl(50, 100%, 70%)",
  ],
  obsidian: [
    "hsl(220, 90%, 70%)", // icy blue
    "hsl(270, 95%, 75%)", // bright purple
    "hsl(150, 85%, 65%)", // emerald green
    "hsl(10, 90%, 70%)", // fiery red
  ],
  twilight: [
    "hsl(250, 80%, 65%)", // deep indigo
    "hsl(290, 85%, 70%)", // amethyst
    "hsl(175, 90%, 65%)", // aqua
    "hsl(40, 85%, 70%)", // amber
  ],
  /**
   * @description A cool, ethereal palette with blues and purples,
   * complemented by a subtle green and a hint of soft pink.
   * Ideal for creating a calming yet vibrant feel on dark backgrounds.
   */
  celestial: [
    "hsl(225, 70%, 75%)", // Sky Blue
    "hsl(270, 60%, 80%)", // Lavender
    "hsl(150, 50%, 70%)", // Mint Green
    "hsl(330, 70%, 85%)", // Pale Rose
  ],
  /**
   * @description A rich, jewel-toned scheme with deep, saturated colors
   * that pop against dark backgrounds, offering a luxurious and bold aesthetic.
   */
  gemstone: [
    "hsl(190, 95%, 65%)", // Sapphire
    "hsl(290, 85%, 70%)", // Amethyst
    "hsl(100, 70%, 60%)", // Peridot
    "hsl(350, 80%, 70%)", // Ruby
  ],
  // TODO: Think about alternative colors for light theme
  gemstoneLight: [
    "hsl(190, 85%, 45%)", // Sapphire (darker for light bg)
    "hsl(290, 75%, 50%)", // Amethyst (darker for light bg)
    "hsl(100, 60%, 40%)", // Peridot (darker for light bg)
    "hsl(350, 70%, 50%)", // Ruby (darker for light bg)
  ],
};

export type ColorSchemeName = keyof typeof colorSchemes;

export const getRandomColorFromScheme = (
  schemeName: ColorSchemeName
): string => {
  const scheme = colorSchemes[schemeName];
  return scheme[Math.floor(Math.random() * scheme.length)];
};

export const getColorScheme = (schemeName: ColorSchemeName): string[] => {
  return colorSchemes[schemeName];
};

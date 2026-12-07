// Mara and the Clockwork Lighthouse — every tuning number, colour and piece of
// fixed text in one place. The playfield is a fixed 1280x720 logical area; the
// renderer scales it to the window, so no rule below depends on the screen size.

export const FIELD = { width: 1280, height: 720 };

/** The strip along the bottom that holds the inventory, in logical pixels. */
export const INVENTORY = { y: 648, height: 72, slot: 64, gap: 10, firstX: 16, slotsX: 126 };

/** The dialogue panel that sits just above the inventory strip. */
export const DIALOGUE = { x: 24, y: 500, width: 1232, height: 132 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

/** How fast Mara walks, in logical pixels per second, and how tall she stands. */
export const MARA = { speed: 260, height: 96, floorY: 560 };

/** The three lens mirrors: each click turns one 45 degrees; the angles that catch the beam. */
export const MIRRORS = { count: 3, stepDegrees: 45, solution: [2, 1, 3] };

/** Clicks of the winding crank needed before the clockwork runs. */
export const WIND_CLICKS = 3;

export const PALETTE = {
  nightSky: '#0d1b33',
  dawnSky: '#f7b267',
  sea: '#16324a',
  cliff: '#3a3f4b',
  cottageWall: '#8a6f4d',
  cottageRoof: '#5d3a2e',
  wood: '#6b4a2f',
  brass: '#d9a441',
  glass: '#bfe8ff',
  lampGlow: '#ffe9a8',
  text: '#f4efe4',
  muted: '#aab3c5',
  panel: '#1c2436',
  panelEdge: '#d9a441',
  hotspot: '#ffd94d',
  inventory: '#141a28',
  dialogue: '#fdf6e3',
  dialogueText: '#23201a',
  maraCloak: '#c0392b',
  maraHair: '#e8b64c',
  catFur: '#4a4a52',
  gull: '#e8ecf1',
};

export const FONT = 'Georgia, "Times New Roman", serif';
export const UI_FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** Where the best (fastest) finish is kept between visits (this browser only). */
export const BEST_KEY = 'mara-lighthouse.best-seconds';

/** Item ids, in the order they appear in the inventory strip. */
export const ITEMS = {
  oil: { id: 'oil', name: 'Oil can', blurb: 'Lamp oil, for the clockwork.' },
  fish: { id: 'fish', name: 'Smoked fish', blurb: 'The cat’s favourite. Probably.' },
  matches: { id: 'matches', name: 'Matches', blurb: 'One good strike lights the lamp.' },
  key: { id: 'key', name: 'Brass stair key', blurb: 'Heavy, warm, and cat-approved.' },
};

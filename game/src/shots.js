// The screenshot scenes behind ?shot=start|play|puzzle|end. Each one sets the
// world to a fixed, hand-chosen moment of a real game — the same seed always
// gives the same frame — so the screenshots are renders of the game itself,
// staged the way a player would reach them.

import { FIELD, ITEMS } from './config.js';
import { SCENE_BASE, SCENE_CLIFF, SCENE_LAMP, SCREEN_PLAY, SCREEN_TITLE, SCREEN_WIN } from './world.js';

const GULL_LINE = [
  'Gull: “Turn the mirrors till the light runs straight —',
  'or the dawn will catch you fumbling with the lamp.”',
];

/**
 * Set `world` to the named scene and return the screen to draw over it, the
 * best finish to show, and the hotspot id to paint hovered, if any.
 */
export function stageShot(name, world) {
  const state = world.state;
  world.reset();
  if (name === 'play') {
    // Mid-game on the cliff path: Mara mid-walk, the gull mid-sentence, oil and
    // fish already in the inventory, three hotspots glowing.
    state.screen = SCREEN_PLAY;
    state.scene = SCENE_CLIFF;
    state.mara.x = 980;
    state.mara.facing = -1;
    state.mara.walking = true;
    state.inventory = [ITEMS.oil.id, ITEMS.fish.id];
    state.flags.oilTaken = true;
    state.flags.fishTaken = true;
    state.flags.gullTalked = true;
    state.dialogue = { speaker: 'Gull', lines: GULL_LINE, index: 0 };
    state.elapsed = 84;
    state.clicks = 17;
    state.ambient = 1.6;
    return { screen: SCREEN_PLAY, best: 0, hoverId: 'gull' };
  }
  if (name === 'puzzle') {
    // The lamp room with the mirrors one turn from true: two aligned, one off,
    // the key and the matches in hand, the hint showing.
    state.screen = SCREEN_PLAY;
    state.scene = SCENE_LAMP;
    state.mara.x = 700;
    state.mara.facing = -1;
    state.inventory = [ITEMS.key.id, ITEMS.matches.id];
    state.flags.oilTaken = true;
    state.flags.fishTaken = true;
    state.flags.matchesTaken = true;
    state.flags.catFed = true;
    state.flags.keyTaken = true;
    state.flags.doorUnlocked = true;
    state.flags.mechanismOiled = true;
    state.flags.wound = 3;
    state.flags.mirrors = [2, 1, 0];
    state.message = 'The last mirror is one turn from true. The beam is almost home.';
    state.messageTimer = 4;
    state.elapsed = 262;
    state.clicks = 41;
    state.ambient = 2.4;
    return { screen: SCREEN_PLAY, best: 0, hoverId: 'mirror-2' };
  }
  if (name === 'end') {
    // The win screen, lamp lit, beam sweeping over a dawn sea.
    state.screen = SCREEN_WIN;
    state.scene = SCENE_LAMP;
    state.flags.lampLit = true;
    state.flags.mirrors = [2, 1, 3];
    state.flags.wound = 3;
    state.elapsed = 318;
    state.clicks = 52;
    state.ambient = 3.1;
    return { screen: SCREEN_WIN, best: 342, hoverId: null };
  }
  // start: the title screen, lighthouse beam sweeping.
  state.screen = SCREEN_TITLE;
  state.ambient = 0.6;
  return { screen: SCREEN_TITLE, best: 0, hoverId: null };
}

export { FIELD };

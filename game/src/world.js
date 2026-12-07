// The game's rules and state, with no drawing and no browser in it: four rooms,
// the keeper Mara, her inventory, the chained puzzles, and the talking gull who
// remembers what you did. step() advances one fixed step; clickAt() takes a click
// in logical coordinates and either walks Mara there first or acts at once.

import { FIELD, INVENTORY, MARA, MIRRORS, STEP, WIND_CLICKS, ITEMS } from './config.js';

export const SCREEN_TITLE = 0;
export const SCREEN_PLAY = 1;
export const SCREEN_WIN = 2;

export const SCENE_COTTAGE = 'cottage';
export const SCENE_CLIFF = 'cliff';
export const SCENE_BASE = 'base';
export const SCENE_LAMP = 'lamp';

export const EVENT_NONE = 0;
export const EVENT_PICKUP = 1;
export const EVENT_TALK = 2;
export const EVENT_ERROR = 4;
export const EVENT_WIND = 8;
export const EVENT_SUCCESS = 16;
export const EVENT_WIN = 32;

const NOTE_TEXT = [
  'Keeper’s note, in Old Tomas’s hand:',
  '“Feed Brindle before you climb. Oil the clockwork, wind it thrice,',
  'and turn the mirrors till the beam runs true. The dawn is coming.”',
];

const GULL_FIRST = [
  'Gull: “Squawk! You’re the new keeper, then?”',
  'Gull: “Turn the mirrors till the light runs straight —',
  'or the dawn will catch you fumbling with the lamp.”',
];
const GULL_AGAIN = [
  'Gull: “Still here? The dawn won’t wait,',
  'and neither will the tide.”',
];

function contains(rect, x, y) {
  return x >= rect.x && x < rect.x + rect.w && y >= rect.y && y < rect.y + rect.h;
}

/** The hotspots of each room: id, label, rectangle, where Mara stands to use it. */
export const HOTSPOTS = {
  [SCENE_COTTAGE]: [
    { id: 'bed', label: 'Mara’s bed', rect: { x: 60, y: 380, w: 220, h: 150 }, walkTo: 170 },
    { id: 'window', label: 'Window', rect: { x: 470, y: 150, w: 170, h: 170 }, walkTo: 555 },
    { id: 'note', label: 'Keeper’s note', rect: { x: 690, y: 300, w: 100, h: 80 }, walkTo: 740 },
    { id: 'fish', label: 'Smoked fish', rect: { x: 820, y: 380, w: 120, h: 90 }, walkTo: 880 },
    { id: 'oil', label: 'Oil can', rect: { x: 980, y: 430, w: 80, h: 80 }, walkTo: 1020 },
    { id: 'matches', label: 'Matches', rect: { x: 1080, y: 300, w: 70, h: 60 }, walkTo: 1115 },
    { id: 'door-out', label: 'Door to the cliff path', rect: { x: 1150, y: 330, w: 110, h: 230 }, walkTo: 1200 },
  ],
  [SCENE_CLIFF]: [
    { id: 'door-back', label: 'Back to the cottage', rect: { x: 40, y: 330, w: 100, h: 230 }, walkTo: 90 },
    { id: 'gull', label: 'Talk to the gull', rect: { x: 290, y: 290, w: 130, h: 120 }, walkTo: 355 },
    { id: 'sign', label: 'Old signpost', rect: { x: 520, y: 380, w: 90, h: 120 }, walkTo: 565 },
    { id: 'sea', label: 'Look at the sea', rect: { x: 700, y: 440, w: 260, h: 110 }, walkTo: 830 },
    { id: 'stairs-up', label: 'Stairs to the lighthouse', rect: { x: 1080, y: 300, w: 160, h: 260 }, walkTo: 1160 },
  ],
  [SCENE_BASE]: [
    { id: 'door-back', label: 'Back to the cliff path', rect: { x: 40, y: 330, w: 100, h: 230 }, walkTo: 90 },
    { id: 'workbench', label: 'Workbench', rect: { x: 200, y: 380, w: 200, h: 120 }, walkTo: 300 },
    { id: 'cat', label: 'Brindle the cat', rect: { x: 470, y: 430, w: 150, h: 100 }, walkTo: 545 },
    { id: 'key', label: 'Brass stair key', rect: { x: 560, y: 505, w: 70, h: 40 }, walkTo: 595, needs: 'catFed' },
    { id: 'mechanism', label: 'Clockwork mechanism', rect: { x: 700, y: 290, w: 190, h: 210 }, walkTo: 795 },
    { id: 'stair-door', label: 'Stair door to the lamp room', rect: { x: 1000, y: 280, w: 150, h: 280 }, walkTo: 1075 },
  ],
  [SCENE_LAMP]: [
    { id: 'hatch', label: 'Hatch down to the workshop', rect: { x: 60, y: 480, w: 110, h: 120 }, walkTo: 115 },
    { id: 'mirror-0', label: 'Lens mirror (click to turn)', rect: { x: 300, y: 200, w: 90, h: 120 }, walkTo: 345 },
    { id: 'mirror-1', label: 'Lens mirror (click to turn)', rect: { x: 560, y: 160, w: 90, h: 120 }, walkTo: 605 },
    { id: 'mirror-2', label: 'Lens mirror (click to turn)', rect: { x: 820, y: 200, w: 90, h: 120 }, walkTo: 865 },
    { id: 'lamp', label: 'The great lamp', rect: { x: 1020, y: 220, w: 160, h: 200 }, walkTo: 1100 },
    { id: 'lamp-window', label: 'Look out to sea', rect: { x: 170, y: 200, w: 130, h: 140 }, walkTo: 235 },
  ],
};

/** Where Mara appears when she enters a room. */
const ENTRY_X = { [SCENE_COTTAGE]: 640, [SCENE_CLIFF]: 200, [SCENE_BASE]: 200, [SCENE_LAMP]: 300 };

export function createWorld(random) {
  const state = {
    screen: SCREEN_TITLE,
    scene: SCENE_COTTAGE,
    mara: { x: 640, facing: 1, walking: false, targetX: null, pending: null },
    inventory: [],
    selected: null,
    flags: {
      noteRead: false, oilTaken: false, fishTaken: false, matchesTaken: false,
      catFed: false, keyTaken: false, doorUnlocked: false,
      mechanismOiled: false, wound: 0, mirrors: [0, 0, 0], lampLit: false,
      gullTalked: false,
    },
    dialogue: null,
    message: '',
    messageTimer: 0,
    elapsed: 0,
    clicks: 0,
    event: EVENT_NONE,
    ambient: 0,
  };

  function reset() {
    state.screen = SCREEN_TITLE;
    state.scene = SCENE_COTTAGE;
    state.mara.x = 640;
    state.mara.facing = 1;
    state.mara.walking = false;
    state.mara.targetX = null;
    state.mara.pending = null;
    state.inventory = [];
    state.selected = null;
    state.flags = {
      noteRead: false, oilTaken: false, fishTaken: false, matchesTaken: false,
      catFed: false, keyTaken: false, doorUnlocked: false,
      mechanismOiled: false, wound: 0, mirrors: [0, 0, 0], lampLit: false,
      gullTalked: false,
    };
    state.dialogue = null;
    state.message = '';
    state.messageTimer = 0;
    state.elapsed = 0;
    state.clicks = 0;
    state.event = EVENT_NONE;
    state.ambient = 0;
  }

  function say(text, event) {
    state.message = text;
    state.messageTimer = 4;
    if (event) state.event = event;
  }

  function talk(speaker, lines) {
    state.dialogue = { speaker, lines, index: 0 };
    state.event = EVENT_TALK;
  }

  function hasItem(id) {
    return state.inventory.includes(id);
  }

  function takeItem(id) {
    if (!hasItem(id)) state.inventory.push(id);
    state.event = EVENT_PICKUP;
  }

  function dropItem(id) {
    state.inventory = state.inventory.filter((item) => item !== id);
    if (state.selected === id) state.selected = null;
  }

  function goTo(scene) {
    state.scene = scene;
    state.mara.x = ENTRY_X[scene];
    state.mara.targetX = null;
    state.mara.pending = null;
    state.mara.walking = false;
    state.selected = null;
  }

  function mirrorsAligned() {
    return state.flags.mirrors.every((angle, i) => angle === MIRRORS.solution[i]);
  }

  function perform(id) {
    const flags = state.flags;
    switch (id) {
      case 'bed':
        say('The bed is still warm. No time for that — dawn is coming.', EVENT_NONE);
        break;
      case 'window':
        say('Through the glass: the sea, black as ink, and the lighthouse standing dark.', EVENT_NONE);
        break;
      case 'note':
        flags.noteRead = true;
        talk('Note', NOTE_TEXT);
        break;
      case 'fish':
        if (flags.fishTaken) { say('The pantry is empty now.', EVENT_NONE); break; }
        flags.fishTaken = true;
        takeItem(ITEMS.fish.id);
        say('Took the smoked fish. Something will want this.', EVENT_NONE);
        break;
      case 'oil':
        if (flags.oilTaken) { say('Nothing left on the shelf but dust.', EVENT_NONE); break; }
        flags.oilTaken = true;
        takeItem(ITEMS.oil.id);
        say('Took the oil can. The clockwork below drinks oil by the pint.', EVENT_NONE);
        break;
      case 'matches':
        if (flags.matchesTaken) { say('The matchbox is empty.', EVENT_NONE); break; }
        flags.matchesTaken = true;
        takeItem(ITEMS.matches.id);
        say('Took the matches. One good strike lights the lamp.', EVENT_NONE);
        break;
      case 'door-out':
        goTo(SCENE_CLIFF);
        break;
      case 'door-back':
        goTo(state.scene === SCENE_CLIFF ? SCENE_COTTAGE : SCENE_CLIFF);
        break;
      case 'gull':
        if (!flags.gullTalked) {
          flags.gullTalked = true;
          talk('Gull', GULL_FIRST);
        } else {
          talk('Gull', GULL_AGAIN);
        }
        break;
      case 'sign':
        say('“LIGHTHOUSE — 200 STEPS. MIND THE GULL.” The paint is older than Mara.', EVENT_NONE);
        break;
      case 'sea':
        say('The sea mutters against the rocks. Somewhere out there, ships are waiting for the light.', EVENT_NONE);
        break;
      case 'stairs-up':
        goTo(SCENE_BASE);
        break;
      case 'workbench':
        say('Spare gears, a cracked lens, and a mug gone cold. Old Tomas’s bench.', EVENT_NONE);
        break;
      case 'cat':
        if (!flags.catFed) {
          talk('Brindle', [
            'Brindle the cat sits on the brass stair key,',
            'tail curled around it like a lock.',
            'She eyes Mara — and Mara’s pockets — with interest.',
          ]);
        } else {
          say('Brindle purrs, full at last, and pads aside, tail high.', EVENT_NONE);
        }
        break;
      case 'key':
        if (!flags.catFed) { say('The cat will not move. Not for anything.', EVENT_NONE); break; }
        if (flags.keyTaken) { say('The key is already in Mara’s pocket.', EVENT_NONE); break; }
        flags.keyTaken = true;
        takeItem(ITEMS.key.id);
        say('Took the brass stair key. It is heavy, warm, and cat-approved.', EVENT_NONE);
        break;
      case 'mechanism':
        if (!flags.mechanismOiled) {
          say('The clockwork is dry as bone. It needs oil before it will turn.', EVENT_NONE);
        } else if (flags.wound < WIND_CLICKS) {
          flags.wound += 1;
          state.event = EVENT_WIND;
          say(`Click... whirr. The gears take the oil gladly. Wound ${flags.wound} of ${WIND_CLICKS}.`, EVENT_NONE);
          if (flags.wound === WIND_CLICKS) say('The clockwork hums, wound tight and ready. Three turns, done.', EVENT_SUCCESS);
        } else {
          say('The clockwork hums, wound tight and ready.', EVENT_NONE);
        }
        break;
      case 'stair-door':
        if (!flags.doorUnlocked) {
          say('Locked. The brass key must be somewhere below.', EVENT_NONE);
        } else {
          goTo(SCENE_LAMP);
        }
        break;
      case 'hatch':
        goTo(SCENE_BASE);
        break;
      case 'mirror-0':
      case 'mirror-1':
      case 'mirror-2': {
        const index = Number(id.slice(-1));
        flags.mirrors[index] = (flags.mirrors[index] + 1) % 8;
        state.event = EVENT_WIND;
        if (mirrorsAligned()) say('The mirrors catch each other — the beam runs straight and true!', EVENT_SUCCESS);
        else say('The mirror turns with a soft click. The beam bends a little closer.', EVENT_NONE);
        break;
      }
      case 'lamp':
        if (flags.wound < WIND_CLICKS) { say('The clockwork isn’t wound — the lamp has no turn.', EVENT_ERROR); break; }
        if (!mirrorsAligned()) { say('The mirrors are out of true; the beam would scatter over the sea.', EVENT_ERROR); break; }
        if (!hasItem(ITEMS.matches.id)) { say('I need something to strike a light with — matches.', EVENT_ERROR); break; }
        flags.lampLit = true;
        state.screen = SCREEN_WIN;
        state.event = EVENT_WIN;
        break;
      case 'lamp-window':
        say('Dawn is a thin gold line on the horizon. Not yet. Soon.', EVENT_NONE);
        break;
      default:
        break;
    }
  }

  /** Use the selected inventory item on a hotspot; returns true when it did something. */
  function useItemOn(itemId, hotspotId) {
    const flags = state.flags;
    if (itemId === ITEMS.fish.id && hotspotId === 'cat') {
      if (flags.catFed) { say('Brindle is full. She licks a paw and ignores the fish.', EVENT_NONE); return true; }
      flags.catFed = true;
      dropItem(ITEMS.fish.id);
      talk('Brindle', ['Brindle wolfs the fish, purrs like a small engine,', 'and pads aside. The brass stair key gleams', 'on the floorboards.']);
      return true;
    }
    if (itemId === ITEMS.oil.id && hotspotId === 'mechanism') {
      if (flags.mechanismOiled) { say('The clockwork is already oiled.', EVENT_NONE); return true; }
      flags.mechanismOiled = true;
      dropItem(ITEMS.oil.id);
      say('Mara oils the clockwork. The gears drink it in and loosen at last.', EVENT_SUCCESS);
      return true;
    }
    if (itemId === ITEMS.key.id && hotspotId === 'stair-door') {
      if (flags.doorUnlocked) { say('The stair door is already unlocked.', EVENT_NONE); return true; }
      flags.doorUnlocked = true;
      dropItem(ITEMS.key.id);
      say('The brass key turns with a deep, satisfied clunk. The stair door is open.', EVENT_SUCCESS);
      return true;
    }
    if (itemId === ITEMS.matches.id && hotspotId === 'lamp') {
      perform('lamp');
      return true;
    }
    say('That doesn’t belong there.', EVENT_ERROR);
    return true;
  }

  /** The hotspots a player can click right now (hidden ones, like the key before the cat moves, stay out). */
  function visibleHotspots() {
    return HOTSPOTS[state.scene].filter((hotspot) => {
      if (hotspot.needs === 'catFed' && !state.flags.catFed) return false;
      if (hotspot.id === 'key' && state.flags.keyTaken) return false;
      if (hotspot.id === 'fish' && state.flags.fishTaken) return false;
      if (hotspot.id === 'oil' && state.flags.oilTaken) return false;
      if (hotspot.id === 'matches' && state.flags.matchesTaken) return false;
      return true;
    });
  }

  /** Walk Mara to a hotspot, then act on it when she arrives. */
  function walkAndDo(hotspot) {
    state.mara.targetX = hotspot.walkTo;
    state.mara.pending = hotspot.id;
    state.mara.walking = true;
  }

  /** Advance an open conversation by one line, without counting it as a click. */
  function advanceDialogue() {
    if (!state.dialogue) return;
    state.dialogue.index += 1;
    if (state.dialogue.index >= state.dialogue.lines.length) state.dialogue = null;
  }

  function clickAt(x, y) {
    if (state.screen !== SCREEN_PLAY) return;
    state.clicks += 1;
    if (state.dialogue) {
      advanceDialogue();
      return;
    }
    if (y >= INVENTORY.y) {
      // An inventory slot: select the item, or put it back down.
      const slots = state.inventory.length;
      const index = Math.floor((x - INVENTORY.slotsX) / (INVENTORY.slot + INVENTORY.gap));
      if (index >= 0 && index < slots) {
        const id = state.inventory[index];
        state.selected = state.selected === id ? null : id;
        state.event = EVENT_NONE;
      }
      return;
    }
    const hotspots = visibleHotspots();
    for (let i = hotspots.length - 1; i >= 0; i -= 1) {
      const hotspot = hotspots[i];
      if (!contains(hotspot.rect, x, y)) continue;
      if (state.selected) {
        const itemId = state.selected;
        state.selected = null;
        if (Math.abs(state.mara.x - hotspot.walkTo) < 4) {
          useItemOn(itemId, hotspot.id);
        } else {
          // Walk over first, then use the item when she arrives.
          state.mara.targetX = hotspot.walkTo;
          state.mara.pending = { use: itemId, on: hotspot.id };
          state.mara.walking = true;
        }
      } else {
        walkAndDo(hotspot);
      }
      return;
    }
    // Empty ground: just walk there.
    state.mara.targetX = Math.max(30, Math.min(FIELD.width - 30, x));
    state.mara.pending = null;
    state.mara.walking = true;
  }

  function step(dt) {
    state.ambient += dt;
    if (state.screen === SCREEN_PLAY) state.elapsed += dt;
    if (state.messageTimer > 0) {
      state.messageTimer -= dt;
      if (state.messageTimer <= 0) state.message = '';
    }
    const mara = state.mara;
    if (mara.targetX !== null) {
      const distance = mara.targetX - mara.x;
      const stride = MARA.speed * dt;
      if (Math.abs(distance) <= stride) {
        mara.x = mara.targetX;
        mara.targetX = null;
        mara.walking = false;
        const pending = mara.pending;
        mara.pending = null;
        if (pending) {
          if (typeof pending === 'string') perform(pending);
          else useItemOn(pending.use, pending.on);
        }
      } else {
        mara.x += Math.sign(distance) * stride;
        mara.facing = distance > 0 ? 1 : -1;
        mara.walking = true;
      }
    }
  }

  return { state, reset, clickAt, advanceDialogue, step, visibleHotspots, perform, mirrorsAligned, hasItem };
}

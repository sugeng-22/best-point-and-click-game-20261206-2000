// Boot and the one loop: clicks are read every frame, the world advances in
// fixed 1/60 s steps (several in a slow frame, none in a fast one), and the
// renderer paints what is there. The game moves between three screens: title,
// play and win. Sounds answer the world's events, and the hovered hotspot is
// found each frame so the cursor and its label answer at once.
//
// ?seed=N fixes the ambience. ?shot=start|play|puzzle|end (with &seed=N) stages
// that scene instead of running the loop, paints it twice and sets
// window.__shotReady for a screenshot.
import { BEST_KEY, FIELD, STEP } from './config.js';
import { createRandom } from './random.js';
import { createWorld, EVENT_ERROR, EVENT_PICKUP, EVENT_SUCCESS, EVENT_TALK, EVENT_WIN, EVENT_WIND, SCREEN_PLAY, SCREEN_TITLE, SCREEN_WIN } from './world.js';
import { ACTION_CONFIRM, ACTION_PAUSE, createInput } from './input.js';
import { createAudio } from './audio.js';
import { createRenderer } from './render.js';
import { stageShot } from './shots.js';

/** The longest frame the loop catches up on; a longer stall (a hidden tab) is dropped, not replayed. */
const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
// The canvas keeps its own 1280x720 backing store (times the device pixel
// ratio), so the painting stays sharp whatever the window's size.
(function fitCanvas() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = FIELD.width * dpr;
  canvas.height = FIELD.height * dpr;
})();
const world = createWorld(createRandom(seed));
window.__world = world; // Test handle: scripted playtests read the state through it.
const renderer = createRenderer(canvas, createRandom(seed ^ 0x9e3779b9));
const audio = createAudio();

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off (private windows): the best finish then lasts this visit only.
  }
}

function runShot(name) {
  const scene = stageShot(name, world);
  let painted = 0;
  function paint() {
    renderer.draw(world.state, scene.screen, scene.best, world.visibleHotspots(), scene.hoverId);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas, FIELD);
  let screen = SCREEN_TITLE;
  let best = readBest();
  let accumulator = 0;
  let last = performance.now();
  let paused = false;

  // Screen readers (and anyone watching the page's text) hear the screen changes.
  function announce(message) {
    status.textContent = message;
  }

  function startGame() {
    world.reset();
    world.state.screen = SCREEN_PLAY;
    accumulator = 0;
    screen = SCREEN_PLAY;
    paused = false;
    announce('Playing. Mara is in the keeper’s cottage. Click a glowing outline to walk there and use it.');
  }

  function winGame() {
    screen = SCREEN_WIN;
    audio.win();
    if (best === 0 || world.state.elapsed < best) {
      best = Math.floor(world.state.elapsed);
      saveBest(best);
    }
    announce(`The lamp is lit! Finished in ${Math.floor(world.state.elapsed)} seconds.`);
  }

  function playEvent(event) {
    if (event & EVENT_WIN) winGame();
    else if (event & EVENT_PICKUP) audio.pickup();
    else if (event & EVENT_TALK) audio.talk();
    else if (event & EVENT_WIND) audio.wind();
    else if (event & EVENT_SUCCESS) audio.success();
    else if (event & EVENT_ERROR) audio.error();
  }

  function handleClicks() {
    const clicks = input.takeClicks();
    for (const click of clicks) {
      audio.unlock();
      if (screen === SCREEN_TITLE) {
        audio.click();
        startGame();
        continue;
      }
      if (screen === SCREEN_WIN) {
        audio.click();
        startGame();
        continue;
      }
      if (paused) continue;
      audio.click();
      world.clickAt(click.x, click.y);
      playEvent(world.state.event);
      world.state.event = 0;
    }
  }

  function handleActions() {
    const actions = input.takeActions();
    if (actions & ACTION_PAUSE && screen === SCREEN_PLAY) {
      paused = !paused;
      announce(paused ? 'Paused.' : 'Playing.');
    }
    if (actions & ACTION_CONFIRM && screen === SCREEN_PLAY && world.state.dialogue) {
      world.advanceDialogue();
    }
  }

  /** The hotspot under the pointer, if any, so the cursor and label answer at once. */
  function hoverHotspot() {
    if (screen !== SCREEN_PLAY || !input.hover.inside || world.state.dialogue) return null;
    for (const hotspot of world.visibleHotspots()) {
      const rect = hotspot.rect;
      if (input.hover.x >= rect.x && input.hover.x < rect.x + rect.w && input.hover.y >= rect.y && input.hover.y < rect.y + rect.h) {
        return hotspot.id;
      }
    }
    if (input.hover.y >= 648) return 'inventory';
    return null;
  }

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    handleActions();
    handleClicks();
    if (screen === SCREEN_PLAY && !paused) {
      while (accumulator >= STEP) {
        world.step(STEP);
        accumulator -= STEP;
      }
      // A walk-then-act finishes inside step(), not inside the click that
      // started it, so its event (a pickup, a win) is answered here.
      if (world.state.event) {
        playEvent(world.state.event);
        world.state.event = 0;
      }
    } else {
      accumulator = 0;
      if (screen === SCREEN_TITLE || screen === SCREEN_WIN) world.step(STEP);
    }
    const hovered = hoverHotspot();
    canvas.style.cursor = hovered ? 'pointer' : 'default';
    renderer.draw(world.state, screen, best, world.visibleHotspots(), hovered);
  }

  // Leaving the tab pauses a running game rather than letting the dawn arrive unseen.
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && screen === SCREEN_PLAY) {
      paused = true;
      announce('Paused.');
    }
  });

  announce('Mara and the Clockwork Lighthouse. Click to begin.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();

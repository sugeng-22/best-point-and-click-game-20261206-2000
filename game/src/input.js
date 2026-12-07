// Keyboard and pointer input, translated into the game's logical 1280x720 space.
// Clicks are queued as one-shot events with their logical position, so a click
// between two frames is never lost and never counted twice; hover is tracked live
// so the cursor and the hotspot label can answer at once.

export const ACTION_CONFIRM = 1;
export const ACTION_PAUSE = 2;
export const ACTION_DISMISS = 4;

const PAUSE_KEYS = new Set(['KeyP', 'Escape']);
const CONFIRM_KEYS = new Set(['Space', 'Enter']);

export function createInput(canvas, field) {
  let actions = 0;
  /** Queued clicks, each { x, y } in logical coordinates, oldest first. */
  const clicks = [];
  const hover = { x: -1, y: -1, inside: false };

  function toLogical(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * field.width,
      y: ((event.clientY - rect.top) / rect.height) * field.height,
    };
  }

  window.addEventListener('keydown', (event) => {
    if (PAUSE_KEYS.has(event.code)) {
      if (!event.repeat) actions |= ACTION_PAUSE;
      event.preventDefault();
    } else if (CONFIRM_KEYS.has(event.code)) {
      if (!event.repeat) actions |= ACTION_CONFIRM;
      event.preventDefault();
    }
  });
  // A key released while the tab is hidden never sends keyup; clicks need no held state.
  window.addEventListener('blur', () => {
    hover.inside = false;
  });
  canvas.addEventListener('pointermove', (event) => {
    const point = toLogical(event);
    hover.x = point.x;
    hover.y = point.y;
    hover.inside = true;
  });
  canvas.addEventListener('pointerleave', () => {
    hover.inside = false;
  });
  canvas.addEventListener('pointerdown', (event) => {
    clicks.push(toLogical(event));
    event.preventDefault();
  });

  return {
    hover,
    /** The one-shot key presses since the last call, as ACTION_* flags. */
    takeActions() {
      const taken = actions;
      actions = 0;
      return taken;
    },
    /** The queued clicks since the last call, oldest first. */
    takeClicks() {
      return clicks.splice(0, clicks.length);
    },
  };
}

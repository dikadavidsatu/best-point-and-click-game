// Input for The Lantern Keeper's Last Night.
// One file, one job: turn mouse and keyboard into walks, looks, talks and uses.
// Clicking a hotspot walks Wren there first and only then runs its action,
// so walking and using answer at once; right-click looks without walking.

import { VIEW_WIDTH, FLOOR_Y, ITEM_NAMES } from './config.js';
import { hotspotAt } from './world.js';
import { say, resetState } from './state.js';
import { playClick, playStep, toggleMute } from './audio.js';
import { inventorySlotAt, muteButtonRect } from './render.js';

const WALK_SPEED = 260;

function canvasPoint(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  const scaleX = canvas.width / rect.width;
  const scaleY = canvas.height / rect.height;
  return {
    x: (event.clientX - rect.left) * scaleX,
    y: (event.clientY - rect.top) * scaleY,
  };
}

function inside(point, rect) {
  return point.x >= rect.x && point.x <= rect.x + rect.w && point.y >= rect.y && point.y <= rect.y + rect.h;
}

/** Start Wren walking toward `x`, then run `action` on arrival. */
function walkTo(state, x, action) {
  state.playerTargetX = Math.max(60, Math.min(VIEW_WIDTH - 60, x));
  state.pendingAction = action;
  state.walking = true;
}

/** Attach all input handlers to the canvas. Returns a per-frame walker. */
export function attachInput(canvas, state) {
  canvas.addEventListener('contextmenu', (event) => {
    event.preventDefault();
    const point = canvasPoint(canvas, event);
    if (state.won) return;
    const spot = hotspotAt(state, point.x, point.y);
    if (spot) say(state, `Look: ${spot.label}`, spot.look, 6);
  });

  canvas.addEventListener('mousemove', (event) => {
    const point = canvasPoint(canvas, event);
    const spot = hotspotAt(state, point.x, point.y);
    state.hover = spot ? { ...spot, mouse: point } : null;
    canvas.style.cursor = spot ? 'pointer' : 'default';
  });

  canvas.addEventListener('mouseleave', () => {
    state.hover = null;
  });

  canvas.addEventListener('click', (event) => {
    const point = canvasPoint(canvas, event);
    if (state.won) {
      resetState(state);
      playClick();
      return;
    }
    // Mute button.
    if (inside(point, muteButtonRect())) {
      const muted = toggleMute();
      say(state, 'Wren', muted ? '“Hush. The night sounds better quiet.”' : '“There — the night has its voice back.”', 4);
      return;
    }
    // Dialogue box: click to dismiss it.
    if (state.dialogue && point.y >= 536 && point.y <= 636 && point.x >= 90 && point.x <= 1190) {
      state.dialogue = null;
      return;
    }
    // Inventory strip: select or put away an item.
    const slot = inventorySlotAt(point.x, point.y);
    if (slot >= 0) {
      const item = state.inventory[slot];
      if (item) {
        state.selectedItem = state.selectedItem === item ? null : item;
        playClick();
        if (state.selectedItem) say(state, 'Wren', `“${ITEM_NAMES[item]} in hand. Now — where does it belong?”`, 4);
      }
      return;
    }
    // A hotspot: walk there, then act (with the selected item, if any).
    const spot = hotspotAt(state, point.x, point.y);
    if (spot) {
      state.moves += 1;
      const item = state.selectedItem;
      state.selectedItem = null;
      walkTo(state, spot.walkX, () => spot.act(state, item));
      playClick();
      return;
    }
    // Empty floor: just walk there.
    if (point.y > FLOOR_Y - 120 && point.y < 648) {
      walkTo(state, point.x, null);
      playStep();
    }
  });

  window.addEventListener('keydown', (event) => {
    if (event.key === 'm' || event.key === 'M') toggleMute();
    if (event.key === 'Escape') {
      state.selectedItem = null;
      state.dialogue = null;
    }
  });

  // The walker, called once a frame from main.js.
  return function stepWalk(deltaSeconds) {
    if (!state.walking || state.playerTargetX === null) return;
    const dx = state.playerTargetX - state.playerX;
    const step = WALK_SPEED * deltaSeconds;
    if (Math.abs(dx) <= step) {
      state.playerX = state.playerTargetX;
      state.playerTargetX = null;
      state.walking = false;
      const action = state.pendingAction;
      state.pendingAction = null;
      if (action) action();
      return;
    }
    state.playerFacing = dx > 0 ? 1 : -1;
    state.playerX += Math.sign(dx) * step;
  };
}

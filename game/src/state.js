// Game state for The Lantern Keeper's Last Night.
// One file, one job: what is true about the world right now — scene, inventory,
// puzzle flags, dialogue, the walker's position — and the small verbs that change it.

import {
  SCENE_LOFT,
  ITEM_OIL,
  ITEM_KEY,
  ITEM_LANTERN,
  ITEM_HOOK,
  ITEM_FLINT,
} from './config.js';

export function createState() {
  return {
    scene: SCENE_LOFT,
    // Wren, the lantern keeper you play, starts by the loft door.
    playerX: 1080,
    playerY: 470,
    playerTargetX: null,
    playerFacing: -1,
    walking: false,
    // The action queued while Wren walks to a hotspot.
    pendingAction: null,
    inventory: [],
    selectedItem: null,
    dialogue: null,
    dialogueTimer: 0,
    // Puzzle flags. Each one is set exactly once, by one named action in world.js.
    flags: {
      metMaren: false,
      tookOil: false,
      tookKey: false,
      crankOiled: false,
      hookFished: false,
      hookGiven: false,
      gateOpen: false,
      metBrann: false,
      metGull: false,
      lanternOiled: false,
      lanternSparked: false,
      lanternWound: false,
      lanternLit: false,
      gullFed: false,
    },
    objective: 'The Great Lantern has gone out. Find what it needs — and relight it before dawn.',
    moves: 0,
    startedAt: Date.now(),
    won: false,
    wonAt: null,
    hover: null,
    toast: null,
    toastTimer: 0,
  };
}

export function hasItem(state, item) {
  return state.inventory.includes(item);
}

export function addItem(state, item) {
  if (!hasItem(state, item)) state.inventory.push(item);
}

export function removeItem(state, item) {
  const at = state.inventory.indexOf(item);
  if (at >= 0) state.inventory.splice(at, 1);
  if (state.selectedItem === item) state.selectedItem = null;
}

export function say(state, speaker, text, seconds = 7) {
  state.dialogue = { speaker, text };
  state.dialogueTimer = seconds;
}

export function setObjective(state, text) {
  state.objective = text;
}

export function setToast(state, text, seconds = 3) {
  state.toast = text;
  state.toastTimer = seconds;
}

/** The three things the Great Lantern needs, and how many are done. */
export function lanternProgress(state) {
  const done = [state.flags.lanternOiled, state.flags.lanternSparked, state.flags.lanternWound].filter(Boolean).length;
  return { done, total: 3 };
}

/** A fresh start for the play-again button on the win screen. */
export function resetState(state) {
  const fresh = createState();
  for (const key of Object.keys(fresh)) state[key] = fresh[key];
}

// Starter inventory used by the screenshot stager: two objects, as the bounty asks.
export const SHOT_INVENTORY = {
  cover: [ITEM_OIL, ITEM_KEY],
  mid: [ITEM_HOOK, ITEM_OIL],
  pier: [ITEM_OIL, ITEM_FLINT, ITEM_LANTERN],
  win: [ITEM_LANTERN, ITEM_FLINT],
};

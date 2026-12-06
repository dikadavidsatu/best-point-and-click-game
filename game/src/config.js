// Shared constants for The Lantern Keeper's Last Night.
// One file, one job: every number the scenes, the walker and the renderer agree on.

export const VIEW_WIDTH = 1280;
export const VIEW_HEIGHT = 720;
export const FLOOR_Y = 560;
export const INVENTORY_Y = 648;
export const INVENTORY_HEIGHT = 64;
export const DIALOGUE_Y = 536;
export const DIALOGUE_HEIGHT = 100;

export const SCENE_LOFT = 'loft';
export const SCENE_LANE = 'lane';
export const SCENE_PIER = 'pier';

export const SCENE_TITLES = {
  [SCENE_LOFT]: 'The Lantern Loft',
  [SCENE_LANE]: 'Cobble Lane',
  [SCENE_PIER]: 'The Old Pier',
};

export const ITEM_OIL = 'oil';
export const ITEM_KEY = 'key';
export const ITEM_LANTERN = 'lantern';
export const ITEM_HOOK = 'hook';
export const ITEM_FLINT = 'flint';

export const ITEM_NAMES = {
  [ITEM_OIL]: 'Oil Can',
  [ITEM_KEY]: 'Brass Key',
  [ITEM_LANTERN]: 'Empty Lantern',
  [ITEM_HOOK]: 'Lucky Hook',
  [ITEM_FLINT]: 'Flint Stone',
};

export const ITEM_BLURBS = {
  [ITEM_OIL]: 'Smells of whale oil. Enough for one stubborn crank — and one great lantern.',
  [ITEM_KEY]: 'Warm brass, cut for the winding drum of the Great Lantern.',
  [ITEM_LANTERN]: 'Your own small lantern. Dark for now — its wick waits for a spark.',
  [ITEM_HOOK]: 'A silver hook, lucky for twenty years, lost down a well for one afternoon.',
  [ITEM_FLINT]: 'Cold grey stone. Strike it right and it bites back with light.',
};

// Warm dusk palette, one voice across all three scenes.
export const PALETTE = {
  ink: '#1c1426',
  parchment: '#f3e6c8',
  parchmentDim: '#cbb98f',
  gold: '#ffb84d',
  goldSoft: '#ffd98a',
  ember: '#ff7a3c',
  teal: '#3fa7a0',
  tealDeep: '#1d5c58',
  wood: '#6b4a2f',
  woodDark: '#4a2f1d',
  stone: '#8d8578',
};

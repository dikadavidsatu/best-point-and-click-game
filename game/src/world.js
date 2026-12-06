// The world of The Lantern Keeper's Last Night: its three scenes, every hotspot,
// and what happens when Wren looks at, talks to, or uses something on it.
// One file, one job: the story and the puzzles. Rendering lives in render.js.

import {
  SCENE_LOFT,
  SCENE_LANE,
  SCENE_PIER,
  ITEM_OIL,
  ITEM_KEY,
  ITEM_LANTERN,
  ITEM_HOOK,
  ITEM_FLINT,
  ITEM_NAMES,
} from './config.js';
import { addItem, hasItem, removeItem, say, setObjective, setToast, lanternProgress } from './state.js';
import { playFail, playPickup, playSuccess, playTalk } from './audio.js';

// ---------------------------------------------------------------------------
// Scene changes
// ---------------------------------------------------------------------------

export function changeScene(state, scene) {
  state.scene = scene;
  state.pendingAction = null;
  state.playerTargetX = null;
  state.walking = false;
  state.selectedItem = null;
  state.dialogue = null;
  if (scene === SCENE_LOFT) {
    state.playerX = 1080;
    state.playerY = 470;
  } else if (scene === SCENE_LANE) {
    state.playerX = 90;
    state.playerY = 480;
  } else {
    state.playerX = 90;
    state.playerY = 480;
  }
}

// ---------------------------------------------------------------------------
// Hotspots. Each one: where it is, what the cursor calls it, what looking
// says, and what happens when Wren arrives there (optionally holding an item).
// ---------------------------------------------------------------------------

function hotspot(id, x, y, r, label, look, walkX, walkY, act) {
  return { id, x, y, r, label, look, walkX, walkY, act };
}

export function hotspotsFor(state) {
  if (state.scene === SCENE_LOFT) return loftHotspots(state);
  if (state.scene === SCENE_LANE) return laneHotspots(state);
  return pierHotspots(state);
}

function loftHotspots(state) {
  const list = [
    hotspot('maren', 205, 395, 62, 'Old Maren', 'Maren has kept this loft for forty winters. Her eyes are still sharp.', 300, 470, (s) => {
      playTalk();
      if (!s.flags.metMaren) {
        s.flags.metMaren = true;
        addItem(s, ITEM_LANTERN);
        say(s, 'Old Maren', '“Wren. The Great Lantern is dark, and dawn is coming. Take your little lantern — and mind the three things it needs: oil, a spark, and the winding key.”');
        setObjective(s, 'Maren gave you an Empty Lantern. The Great Lantern needs oil, a spark, and the winding key.');
      } else if (!s.flags.tookOil) {
        say(s, 'Old Maren', '“The oil can is by the workbench, child. A lantern drinks before it shines.”');
      } else if (!s.flags.tookKey) {
        say(s, 'Old Maren', '“The brass key hangs by the window. It winds the great drum — nothing else will turn it.”');
      } else {
        say(s, 'Old Maren', '“Oil, spark, key. You carry two already. The fisher Brann guards the pier — and he has lost something precious.”');
      }
    }),
    hotspot('window', 985, 195, 70, 'Dusty Window', 'Through the glass: Mirell asleep, and the pier standing dark against the sea.', 900, 470, (s) => {
      say(s, 'Wren', '“The whole village is dark. If the Great Lantern stays out, no boat finds its way home tonight.”');
    }),
    hotspot('shelf', 480, 360, 60, 'Keeper’s Shelf', 'Logbooks, wick trimmings, and a jar of fireflies that blink in slow rhythm.', 480, 470, (s) => {
      say(s, 'Wren', '“Keeper’s log, last page: a lantern is three promises — oil, spark, and a wound spring. Forget one, and the dark keeps the harbour.”');
    }),
  ];
  if (!state.flags.tookOil) {
    list.push(hotspot('oilcan', 330, 455, 46, 'Oil Can', 'A dented can of whale oil, still half full.', 330, 470, (s) => {
      s.flags.tookOil = true;
      addItem(s, ITEM_OIL);
      playPickup();
      say(s, 'Wren', '“Oil — one promise kept.”');
      setToast(s, 'Picked up: Oil Can');
      setObjective(s, 'You have the oil. Find the brass key, then head down to Cobble Lane.');
    }));
  }
  if (!state.flags.tookKey) {
    list.push(hotspot('brasskey', 640, 295, 42, 'Brass Key', 'A heavy brass key on a nail, warm as if it remembers being held.', 640, 470, (s) => {
      s.flags.tookKey = true;
      addItem(s, ITEM_KEY);
      playPickup();
      say(s, 'Wren', '“The winding key — two promises kept.”');
      setToast(s, 'Picked up: Brass Key');
      setObjective(s, 'Oil and key in hand. Down the stairs — Brann the fisher guards the pier.');
    }));
  }
  list.push(hotspot('door', 1155, 420, 55, 'Stairs Down', 'Wooden stairs down to Cobble Lane, smelling of rain and salt.', 1100, 470, (s) => {
    if (!s.flags.metMaren) {
      playFail();
      say(s, 'Wren', '“Wait — Maren will want a word before I go. She always does.”');
      return;
    }
    playTalk();
    changeScene(s, SCENE_LANE);
    say(s, 'Wren', '“Cobble Lane. The well, the cart — and Brann, somewhere, guarding his pier.”');
  }));
  return list;
}

function laneHotspots(state) {
  const list = [
    hotspot('well', 300, 375, 70, 'Old Well', 'A stone well with a rusted crank. Something glints far below, in the bucket.', 300, 480, (s, item) => {
      if (item === ITEM_OIL && !s.flags.crankOiled) {
        s.flags.crankOiled = true;
        playSuccess();
        say(s, 'Wren', '“Oil on the crank… there. It turns again.”');
        setObjective(s, 'The crank turns. Lower the bucket and see what glints below.');
        return;
      }
      if (!s.flags.crankOiled) {
        playFail();
        say(s, 'Wren', '“The crank is rusted solid. It needs oil before it will turn.”');
        return;
      }
      if (!s.flags.hookFished) {
        s.flags.hookFished = true;
        addItem(s, ITEM_HOOK);
        playPickup();
        say(s, 'Wren', '“A silver hook! Brann’s lucky hook — he must have dropped it down the well.”');
        setToast(s, 'Fished up: Lucky Hook');
        setObjective(s, 'Brann’s Lucky Hook is yours. A fisher never forgets a favour — go and see him.');
        return;
      }
      say(s, 'Wren', '“The bucket is empty now. Just cold water and my own reflection.”');
    }),
    hotspot('cart', 720, 440, 60, 'Fish Cart', 'An overturned cart, its barrels spilled. Herrings everywhere — the gulls are delighted.', 720, 480, (s) => {
      say(s, 'Wren', '“Brann’s cart tipped in the storm. No wonder he is in a foul mood — and no wonder the gulls love him.”');
    }),
    hotspot('lamp', 520, 250, 48, 'Lane Lamp', 'A street lamp, unlit. The whole lane waits for the Great Lantern to wake it.', 520, 480, (s) => {
      say(s, 'Wren', '“Every lamp in Mirell is lit from the Great Lantern’s flame. No flame, no light — anywhere.”');
    }),
    hotspot('brann', 965, 415, 62, 'Brann the Fisher', 'Brann, broad as a barrel, arms crossed in front of the pier gate.', 880, 480, (s, item) => {
      playTalk();
      if (item === ITEM_HOOK && !s.flags.hookGiven) {
        s.flags.hookGiven = true;
        removeItem(s, ITEM_HOOK);
        addItem(s, ITEM_FLINT);
        s.flags.gateOpen = true;
        playSuccess();
        say(s, 'Brann', '“My hook! My lucky hook! Wren, you are a treasure. Take my flint — and the pier is yours. Light that lantern, keeper!”');
        setToast(s, 'Brann gave you: Flint Stone — the pier gate is open!');
        setObjective(s, 'You have the spark. To the pier — oil, spark, key, and the Great Lantern.');
        return;
      }
      if (!s.flags.metBrann) {
        s.flags.metBrann = true;
        say(s, 'Brann', '“Pier’s closed, keeper. My lucky hook went down the well this morning, and I am not moving till it comes back.”');
        setObjective(s, 'Brann will not move without his Lucky Hook. Something glints down the Old Well…');
        return;
      }
      if (!s.flags.hookGiven) {
        say(s, 'Brann', '“No hook, no pier. Check the well — I heard it clink when it fell, down where the bucket sits.”');
        return;
      }
      say(s, 'Brann', '“Go on, keeper! The lantern won’t light itself — though at this rate, I half expect it to try.”');
    }),
    hotspot('gate', 1195, 330, 55, 'Pier Gate', 'An iron gate to the Old Pier, chained and padlocked.', 1130, 480, (s) => {
      if (!s.flags.gateOpen) {
        playFail();
        say(s, 'Wren', '“Locked. Brann holds the pier — and Brann is not moving without his hook.”');
        return;
      }
      changeScene(s, SCENE_PIER);
      say(s, 'Wren', '“The Old Pier. There it stands — the Great Lantern, dark as a held breath.”');
    }),
    hotspot('backdoor', 55, 430, 50, 'Back to the Loft', 'The door back up to the Lantern Loft.', 90, 480, (s) => {
      changeScene(s, SCENE_LOFT);
      say(s, 'Wren', '“Back in the loft. Warm wood, old paper — and Maren, pretending not to listen.”');
    }),
  ];
  return list;
}

function pierHotspots(state) {
  const list = [
    hotspot('greatlantern', 640, 290, 95, 'The Great Lantern', 'A tower of brass and glass, taller than three men. Its great lens stares dark at the sea.', 640, 480, (s, item) => {
      if (s.flags.lanternLit) {
        say(s, 'Wren', '“It burns. It burns! The light is going out to sea, and the boats will see it.”');
        return;
      }
      if (item === ITEM_OIL && !s.flags.lanternOiled) {
        s.flags.lanternOiled = true;
        playSuccess();
        say(s, 'Wren', '“Oil in the reservoir. The wick drinks it up, dark and slow.”');
        checkLantern(s);
        return;
      }
      if (item === ITEM_FLINT && !s.flags.lanternSparked) {
        s.flags.lanternSparked = true;
        playSuccess();
        say(s, 'Wren', '“Flint on steel — a spark catches! The wick takes it, shy as a secret.”');
        checkLantern(s);
        return;
      }
      if (item === ITEM_KEY && !s.flags.lanternWound) {
        s.flags.lanternWound = true;
        playSuccess();
        say(s, 'Wren', '“The key turns… the drum winds, the lens begins its slow turn. Almost there.”');
        checkLantern(s);
        return;
      }
      if (item) {
        playFail();
        say(s, 'Wren', `“The ${ITEM_NAMES[item]} is no use on the lantern right now.”`);
        return;
      }
      const p = lanternProgress(s);
      if (p.done === 0) {
        say(s, 'Wren', '“Dark, cold, still. It needs three promises: oil in the reservoir, a spark on the wick, and the key wound tight.”');
      } else {
        const missing = [];
        if (!s.flags.lanternOiled) missing.push('oil');
        if (!s.flags.lanternSparked) missing.push('a spark');
        if (!s.flags.lanternWound) missing.push('the winding key');
        say(s, 'Wren', `“${p.done} of 3 promises kept. Still missing: ${missing.join(', ')}.”`);
      }
    }),
    hotspot('crates', 220, 465, 55, 'Salt Crates', 'Crates of salt and rope, stencilled with the names of boats long gone.', 220, 480, (s) => {
      say(s, 'Wren', '“Salt, rope, and a crate marked for the boat that never came home. The lantern is for them, too.”');
    }),
    hotspot('gull', 1015, 225, 50, 'Old Gull', 'A one-legged gull on a post, watching the sea like it owns the mortgage on it.', 950, 480, (s) => {
      playTalk();
      if (!s.flags.metGull) {
        s.flags.metGull = true;
        say(s, 'Old Gull', '“KRAA! You are the keeper, then. The light went out and the fish laughed at us. Light it, and I shall forgive the sea.”');
      } else if (s.flags.lanternLit) {
        say(s, 'Old Gull', '“KRAA! There it is! The sea can keep its secrets now — we have the light back.”');
      } else {
        say(s, 'Old Gull', '“KRAA! Oil, spark, key. Even a gull knows it. What are you waiting for, keeper?”');
      }
    }),
    hotspot('rowboat', 1120, 505, 55, 'Rowboat', 'A little rowboat, bumping gently against the pier in the dark water.', 1060, 480, (s) => {
      say(s, 'Wren', '“The boats wait out there in the dark. Every minute the lantern stays out is a minute they cannot come home.”');
    }),
    hotspot('backlane', 65, 480, 50, 'Back to the Lane', 'The pier gate, back to Cobble Lane.', 90, 480, (s) => {
      changeScene(s, SCENE_LANE);
      say(s, 'Wren', '“Back to the lane. The pier will wait — but not forever.”');
    }),
  ];
  return list;
}

/** After each lantern step, check whether all three promises are kept. */
function checkLantern(state) {
  const p = lanternProgress(state);
  if (p.done >= p.total) {
    state.flags.lanternLit = true;
    state.won = true;
    state.wonAt = Date.now();
    playSuccess();
    setObjective(state, 'The Great Lantern burns again. Mirell is saved — dawn can come.');
    say(state, 'Wren', '“There — THERE! The light! Oh, look at it go, out across the water, calling every boat home!”');
  } else {
    setObjective(state, `The Great Lantern: ${p.done} of 3 promises kept — oil, spark, winding key.`);
  }
}

// ---------------------------------------------------------------------------
// Picking: find the hotspot under a point, and run its action on arrival.
// ---------------------------------------------------------------------------

export function hotspotAt(state, x, y) {
  const list = hotspotsFor(state);
  for (let i = list.length - 1; i >= 0; i -= 1) {
    const h = list[i];
    const dx = x - h.x;
    const dy = y - h.y;
    if (dx * dx + dy * dy <= h.r * h.r) return h;
  }
  return null;
}

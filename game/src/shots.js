// Screenshot staging for The Lantern Keeper's Last Night.
// `?shot=cover|mid|pier|win` puts the real game into a real, playable state —
// the same flags, inventory and dialogue a player would have at that moment —
// so each screenshot is a genuine render of the game's own code, not a mockup.
// The cover is the loft at the start of the story; mid is the lane with the
// hook puzzle; pier is the dark Great Lantern; win is the lantern relit.

import { SCENE_LOFT, SCENE_LANE, SCENE_PIER } from './config.js';
import { say, setObjective } from './state.js';
import { changeScene } from './world.js';

/**
 * Stage the named shot on a fresh state and return the fixed clock (seconds)
 * the renderer should use, so the frame is identical on every run.
 */
export function stageShot(name, state) {
  if (name === 'mid') {
    changeScene(state, SCENE_LANE);
    state.flags.metMaren = true;
    state.flags.tookOil = true;
    state.flags.tookKey = true;
    state.flags.crankOiled = true;
    state.flags.hookFished = true;
    state.inventory = ['hook', 'oil'];
    state.playerX = 430;
    state.playerY = 480;
    state.playerFacing = 1;
    setObjective(state, 'Brann’s Lucky Hook is yours. A fisher never forgets a favour — go and see him.');
    say(state, 'Brann', '“Pier’s closed, keeper. My lucky hook went down the well this morning, and I am not moving till it comes back.”');
    return 1.6;
  }
  if (name === 'pier') {
    changeScene(state, SCENE_PIER);
    state.flags.metMaren = true;
    state.flags.tookOil = true;
    state.flags.tookKey = true;
    state.flags.crankOiled = true;
    state.flags.hookFished = true;
    state.flags.hookGiven = true;
    state.flags.gateOpen = true;
    state.flags.lanternOiled = true;
    state.inventory = ['oil', 'flint', 'lantern'];
    state.playerX = 520;
    state.playerY = 480;
    state.playerFacing = 1;
    setObjective(state, 'The Great Lantern: 1 of 3 promises kept — oil, spark, winding key.');
    say(state, 'Wren', '“Oil in the reservoir. The wick drinks it up, dark and slow. Now — a spark, and the key.”');
    return 2.2;
  }
  if (name === 'win') {
    changeScene(state, SCENE_PIER);
    state.flags.metMaren = true;
    state.flags.tookOil = true;
    state.flags.tookKey = true;
    state.flags.crankOiled = true;
    state.flags.hookFished = true;
    state.flags.hookGiven = true;
    state.flags.gateOpen = true;
    state.flags.lanternOiled = true;
    state.flags.lanternSparked = true;
    state.flags.lanternWound = true;
    state.flags.lanternLit = true;
    state.flags.metGull = true;
    state.won = true;
    state.wonAt = state.startedAt + 7 * 60 * 1000;
    state.moves = 23;
    state.inventory = ['lantern', 'flint'];
    state.playerX = 520;
    state.playerY = 480;
    state.playerFacing = 1;
    setObjective(state, 'The Great Lantern burns again. Mirell is saved — dawn can come.');
    say(state, 'Wren', '“There — THERE! The light! Oh, look at it go, out across the water, calling every boat home!”');
    return 2.8;
  }
  // Cover: the loft, Maren's opening line, oil and key already pocketed.
  changeScene(state, SCENE_LOFT);
  state.flags.metMaren = true;
  state.flags.tookOil = true;
  state.flags.tookKey = true;
  state.inventory = ['oil', 'key'];
  state.playerX = 700;
  state.playerY = 470;
  state.playerFacing = -1;
  setObjective(state, 'Maren gave you an Empty Lantern. The Great Lantern needs oil, a spark, and the winding key.');
  say(state, 'Old Maren', '“Wren. The Great Lantern is dark, and dawn is coming. Take your little lantern — and mind the three things it needs: oil, a spark, and the winding key.”');
  return 1.2;
}

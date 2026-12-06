// Boot and game loop for The Lantern Keeper's Last Night.
// One file, one job: start the canvas, run one frame at a time, and honour
// `?shot=<name>` for screenshots — a fixed clock, so a shot is reproducible.

import { VIEW_WIDTH, VIEW_HEIGHT } from './config.js';
import { createState } from './state.js';
import { render } from './render.js';
import { attachInput } from './input.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const state = createState();
const stepWalk = attachInput(canvas, state);

const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
let fixedTime = null;
if (shotName) {
  fixedTime = stageShot(shotName, state);
  // In shot mode the hover is a real hotspot, so the cover shows its label.
  state.hover = { id: 'maren', label: 'Old Maren', mouse: { x: 205, y: 395 } };
  if (shotName === 'mid') state.hover = { id: 'well', label: 'Old Well', mouse: { x: 300, y: 375 } };
  if (shotName === 'pier' || shotName === 'win') state.hover = { id: 'greatlantern', label: 'The Great Lantern', mouse: { x: 640, y: 290 } };
}

let last = performance.now();

function frame(now) {
  const delta = Math.min(0.05, (now - last) / 1000);
  last = now;
  const time = fixedTime !== null ? fixedTime : now / 1000;
  if (fixedTime === null) {
    stepWalk(delta);
    if (state.dialogueTimer > 0) {
      state.dialogueTimer -= delta;
      if (state.dialogueTimer <= 0) state.dialogue = null;
    }
    if (state.toastTimer > 0) state.toastTimer -= delta;
  }
  render(ctx, state, time);
  requestAnimationFrame(frame);
}

// A first frame right away, so a headless screenshot never catches a blank canvas.
render(ctx, state, fixedTime !== null ? fixedTime : 0);
requestAnimationFrame(frame);

// Keep the canvas crisp on wide screens: the element is 1280x720 by attribute.
canvas.width = VIEW_WIDTH;
canvas.height = VIEW_HEIGHT;

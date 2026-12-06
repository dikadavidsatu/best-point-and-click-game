// Painting for The Lantern Keeper's Last Night.
// One file, one job: everything the player sees, drawn on one canvas with
// gradients and shapes — no image files, so the game stays fully offline.
// Every scene is painted from the same dusk palette, with one clear focal
// point: the window in the loft, the well in the lane, the Great Lantern.

import {
  VIEW_WIDTH,
  VIEW_HEIGHT,
  FLOOR_Y,
  INVENTORY_Y,
  INVENTORY_HEIGHT,
  DIALOGUE_Y,
  DIALOGUE_HEIGHT,
  SCENE_LOFT,
  SCENE_LANE,
  SCENE_PIER,
  SCENE_TITLES,
  ITEM_OIL,
  ITEM_KEY,
  ITEM_LANTERN,
  ITEM_HOOK,
  ITEM_FLINT,
  ITEM_NAMES,
  PALETTE,
} from './config.js';
import { hasItem, lanternProgress } from './state.js';
import { hotspotsFor } from './world.js';
import { isMuted } from './audio.js';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line === '' ? word : `${line} ${word}`;
    if (ctx.measureText(test).width > maxWidth && line !== '') {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line !== '') lines.push(line);
  return lines;
}

function glow(ctx, x, y, radius, color, alpha) {
  const g = ctx.createRadialGradient(x, y, 2, x, y, radius);
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.globalAlpha = alpha;
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
}

function stars(ctx, time, count, top) {
  ctx.fillStyle = '#fff6d8';
  for (let i = 0; i < count; i += 1) {
    const x = (i * 173 + 41) % VIEW_WIDTH;
    const y = (i * 97 + 23) % top;
    const tw = 0.35 + 0.3 * Math.sin(time * 1.4 + i * 2.1);
    ctx.globalAlpha = tw;
    ctx.fillRect(x, y, 2, 2);
  }
  ctx.globalAlpha = 1;
}

// ---------------------------------------------------------------------------
// Characters, drawn by silhouette: a hooded keeper, a shawled elder,
// a broad fisher, a one-legged gull.
// ---------------------------------------------------------------------------

function drawWren(ctx, x, y, facing, walking, time) {
  const bob = walking ? Math.sin(time * 10) * 3 : Math.sin(time * 2) * 1.2;
  const yy = y + bob;
  // Lantern glow in her hand.
  glow(ctx, x + facing * 26, yy - 22, 46, '#ffb84d', 0.5 + 0.08 * Math.sin(time * 5));
  // Cloak.
  ctx.fillStyle = '#2e5d4f';
  ctx.beginPath();
  ctx.moveTo(x - 16, yy + 34);
  ctx.quadraticCurveTo(x - 20, yy - 8, x - 6, yy - 20);
  ctx.lineTo(x + 6, yy - 20);
  ctx.quadraticCurveTo(x + 20, yy - 8, x + 16, yy + 34);
  ctx.closePath();
  ctx.fill();
  // Hood and face.
  ctx.fillStyle = '#27493e';
  ctx.beginPath();
  ctx.arc(x, yy - 26, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f3d9a4';
  ctx.beginPath();
  ctx.arc(x + facing * 4, yy - 25, 7, 0, Math.PI * 2);
  ctx.fill();
  // Scarf.
  ctx.fillStyle = '#ffb84d';
  ctx.fillRect(x - 10, yy - 16, 20, 5);
  ctx.fillRect(x - facing * 12, yy - 14, 5, 12);
  // Little lantern.
  ctx.fillStyle = '#3a2c1c';
  ctx.fillRect(x + facing * 20 - 4, yy - 30, 9, 14);
  ctx.fillStyle = '#ffe9a8';
  ctx.fillRect(x + facing * 20 - 2, yy - 27, 5, 8);
}

function drawMaren(ctx, x, y, time) {
  const sway = Math.sin(time * 1.2) * 1.5;
  ctx.fillStyle = '#5d3a5e';
  ctx.beginPath();
  ctx.moveTo(x - 26 + sway, y + 40);
  ctx.quadraticCurveTo(x - 30, y - 20, x, y - 34);
  ctx.quadraticCurveTo(x + 30, y - 20, x + 26 - sway, y + 40);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#e8dcc8';
  ctx.beginPath();
  ctx.arc(x, y - 40, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f3e6c8';
  ctx.beginPath();
  ctx.arc(x, y - 46, 15, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = '#2c1a2e';
  ctx.fillRect(x - 8, y - 42, 4, 2);
  ctx.fillRect(x + 4, y - 42, 4, 2);
  // Her cane.
  ctx.strokeStyle = '#6b4a2f';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x + 30, y - 10);
  ctx.lineTo(x + 34, y + 40);
  ctx.stroke();
}

function drawBrann(ctx, x, y, time) {
  const sway = Math.sin(time * 1.1) * 2;
  // Broad coat.
  ctx.fillStyle = '#31465e';
  ctx.beginPath();
  ctx.moveTo(x - 34, y + 44);
  ctx.quadraticCurveTo(x - 38, y - 22, x - 8, y - 34);
  ctx.lineTo(x + 8, y - 34);
  ctx.quadraticCurveTo(x + 38, y - 22, x + 34, y + 44);
  ctx.closePath();
  ctx.fill();
  // Belt and buttons.
  ctx.fillStyle = '#c98f2e';
  ctx.fillRect(x - 30, y + 8, 60, 6);
  // Beard and face.
  ctx.fillStyle = '#f3d9a4';
  ctx.beginPath();
  ctx.arc(x, y - 42, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8e0d0';
  ctx.beginPath();
  ctx.arc(x, y - 34, 12, 0, Math.PI);
  ctx.fill();
  // Fisherman's cap.
  ctx.fillStyle = '#22303f';
  ctx.beginPath();
  ctx.arc(x, y - 48, 15, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(x - 16 + sway, y - 50, 32, 4);
  // Crossed arms.
  ctx.strokeStyle = '#26374a';
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(x - 26, y - 8);
  ctx.lineTo(x + 22, y + 2);
  ctx.moveTo(x + 26, y - 8);
  ctx.lineTo(x - 22, y + 2);
  ctx.stroke();
}

function drawGull(ctx, x, y, time) {
  const bob = Math.sin(time * 2.4) * 3;
  ctx.fillStyle = '#e8e6df';
  ctx.beginPath();
  ctx.ellipse(x, y + bob, 16, 11, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x + 12, y - 10 + bob, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f0a13c';
  ctx.beginPath();
  ctx.moveTo(x + 18, y - 11 + bob);
  ctx.lineTo(x + 28, y - 8 + bob);
  ctx.lineTo(x + 18, y - 6 + bob);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#1c1426';
  ctx.fillRect(x + 13, y - 13 + bob, 2, 2);
  ctx.strokeStyle = '#f0a13c';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x, y + 10 + bob);
  ctx.lineTo(x, y + 26);
  ctx.stroke();
}

// ---------------------------------------------------------------------------
// Item icons for the inventory strip.
// ---------------------------------------------------------------------------

function drawItemIcon(ctx, item, x, y, size) {
  const s = size;
  ctx.save();
  ctx.translate(x, y);
  if (item === ITEM_OIL) {
    ctx.fillStyle = '#7a5a2e';
    roundRect(ctx, -s * 0.32, -s * 0.2, s * 0.64, s * 0.55, 5);
    ctx.fill();
    ctx.fillStyle = '#9c7a3e';
    ctx.fillRect(-s * 0.1, -s * 0.42, s * 0.2, s * 0.24);
    ctx.strokeStyle = '#9c7a3e';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(s * 0.3, -s * 0.1);
    ctx.lineTo(s * 0.48, -s * 0.34);
    ctx.stroke();
    ctx.fillStyle = '#ffd98a';
    ctx.beginPath();
    ctx.arc(s * 0.48, -s * 0.36, 3, 0, Math.PI * 2);
    ctx.fill();
  } else if (item === ITEM_KEY) {
    ctx.strokeStyle = '#ffcf6e';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(-s * 0.12, -s * 0.12, s * 0.2, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(s * 0.05, s * 0.05);
    ctx.lineTo(s * 0.42, s * 0.42);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(s * 0.3, s * 0.3);
    ctx.lineTo(s * 0.42, s * 0.18);
    ctx.moveTo(s * 0.38, s * 0.38);
    ctx.lineTo(s * 0.48, s * 0.28);
    ctx.stroke();
  } else if (item === ITEM_LANTERN) {
    glow(ctx, 0, 0, s * 0.5, '#ffb84d', 0.55);
    ctx.fillStyle = '#3a2c1c';
    roundRect(ctx, -s * 0.22, -s * 0.4, s * 0.44, s * 0.8, 4);
    ctx.fill();
    ctx.fillStyle = '#ffe9a8';
    roundRect(ctx, -s * 0.14, -s * 0.28, s * 0.28, s * 0.56, 3);
    ctx.fill();
    ctx.fillStyle = '#3a2c1c';
    ctx.fillRect(-s * 0.26, -s * 0.48, s * 0.52, s * 0.08);
  } else if (item === ITEM_HOOK) {
    ctx.strokeStyle = '#dfe6ea';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(0, s * 0.08, s * 0.26, Math.PI * 1.15, Math.PI * 2.4);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-s * 0.24, -s * 0.06);
    ctx.lineTo(-s * 0.24, -s * 0.42);
    ctx.stroke();
    ctx.fillStyle = '#ffb84d';
    ctx.beginPath();
    ctx.arc(s * 0.18, -s * 0.28, 3, 0, Math.PI * 2);
    ctx.fill();
  } else if (item === ITEM_FLINT) {
    ctx.fillStyle = '#8d8578';
    ctx.beginPath();
    ctx.moveTo(-s * 0.32, s * 0.2);
    ctx.lineTo(-s * 0.1, -s * 0.34);
    ctx.lineTo(s * 0.28, -s * 0.22);
    ctx.lineTo(s * 0.36, s * 0.18);
    ctx.lineTo(s * 0.05, s * 0.36);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath();
    ctx.arc(s * 0.3, -s * 0.3, 3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

// ---------------------------------------------------------------------------
// Scenes
// ---------------------------------------------------------------------------

function paintLoft(ctx, state, time) {
  const sky = ctx.createLinearGradient(0, 0, 0, VIEW_HEIGHT);
  sky.addColorStop(0, '#2b1d3d');
  sky.addColorStop(0.55, '#6b4a3a');
  sky.addColorStop(1, '#3a2c1c');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  stars(ctx, time, 26, 130);
  // Window: the focal point, dusk over the village.
  ctx.fillStyle = '#1d1426';
  roundRect(ctx, 900, 110, 190, 190, 10);
  ctx.fill();
  const win = ctx.createLinearGradient(910, 120, 1090, 290);
  win.addColorStop(0, '#e8a34c');
  win.addColorStop(0.6, '#8a5a7a');
  win.addColorStop(1, '#3a2c5e');
  ctx.fillStyle = win;
  roundRect(ctx, 912, 122, 166, 166, 6);
  ctx.fill();
  ctx.fillStyle = '#2b1d3d';
  ctx.beginPath();
  ctx.arc(1040, 240, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1d1426';
  ctx.fillRect(988, 122, 8, 166);
  ctx.fillRect(912, 200, 166, 8);
  // Roof beams and wooden walls.
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(0, 0, VIEW_WIDTH, 26);
  ctx.fillRect(0, 300, VIEW_WIDTH, 14);
  ctx.fillStyle = PALETTE.wood;
  for (let i = 0; i < 7; i += 1) ctx.fillRect(60 + i * 180, 26, 12, 560);
  // Floor.
  ctx.fillStyle = '#5d4128';
  ctx.fillRect(0, FLOOR_Y, VIEW_WIDTH, VIEW_HEIGHT - FLOOR_Y);
  ctx.fillStyle = '#4a2f1d';
  for (let i = 0; i < 12; i += 1) ctx.fillRect(0, FLOOR_Y + 18 + i * 12, VIEW_WIDTH, 2);
  // Rug.
  ctx.fillStyle = '#7a3b3b';
  roundRect(ctx, 120, FLOOR_Y + 26, 420, 90, 12);
  ctx.fill();
  ctx.strokeStyle = '#ffb84d';
  ctx.lineWidth = 3;
  roundRect(ctx, 136, FLOOR_Y + 38, 388, 66, 8);
  ctx.stroke();
  // Shelf with logbooks.
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(420, 340, 150, 14);
  ctx.fillStyle = '#8a5a3a';
  for (let i = 0; i < 6; i += 1) ctx.fillRect(428 + i * 22, 306, 16, 34);
  ctx.fillStyle = '#3fa7a0';
  ctx.fillRect(560 - 12, 306, 16, 34);
  // Brass key on its nail, by the window.
  if (!state.flags.tookKey) {
    glow(ctx, 640, 295, 40, '#ffcf6e', 0.5 + 0.15 * Math.sin(time * 3));
    drawItemIcon(ctx, ITEM_KEY, 640, 295, 44);
  }
  // Oil can by the workbench.
  if (!state.flags.tookOil) {
    glow(ctx, 330, 455, 40, '#ffd98a', 0.45 + 0.15 * Math.sin(time * 3 + 1));
    drawItemIcon(ctx, ITEM_OIL, 330, 455, 48);
  }
  // Hanging lanterns.
  for (const lx of [760, 1180]) {
    glow(ctx, lx, 180, 60, '#ffb84d', 0.35);
    ctx.strokeStyle = '#2c1a12';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(lx, 26);
    ctx.lineTo(lx, 150);
    ctx.stroke();
    drawItemIcon(ctx, ITEM_LANTERN, lx, 178, 40);
  }
  drawMaren(ctx, 205, 430, time);
}

function paintLane(ctx, state, time) {
  const sky = ctx.createLinearGradient(0, 0, 0, VIEW_HEIGHT);
  sky.addColorStop(0, '#1d2a4a');
  sky.addColorStop(0.5, '#5e4a6b');
  sky.addColorStop(1, '#2c2138');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  stars(ctx, time, 34, 150);
  // Moon.
  ctx.fillStyle = '#f3e6c8';
  ctx.beginPath();
  ctx.arc(1120, 90, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d8c9a3';
  ctx.beginPath();
  ctx.arc(1110, 82, 8, 0, Math.PI * 2);
  ctx.arc(1132, 98, 6, 0, Math.PI * 2);
  ctx.fill();
  // Rooftops.
  ctx.fillStyle = '#241a30';
  for (let i = 0; i < 5; i += 1) {
    const x = i * 260;
    ctx.beginPath();
    ctx.moveTo(x, 330);
    ctx.lineTo(x + 130, 210);
    ctx.lineTo(x + 260, 330);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = '#ffd98a';
  for (const [wx, wy] of [[120, 280], [380, 260], [900, 270], [1050, 250]]) {
    ctx.globalAlpha = 0.75 + 0.2 * Math.sin(time * 2 + wx);
    ctx.fillRect(wx, wy, 22, 28);
  }
  ctx.globalAlpha = 1;
  // Cobbles.
  ctx.fillStyle = '#4a4038';
  ctx.fillRect(0, FLOOR_Y - 60, VIEW_WIDTH, VIEW_HEIGHT - FLOOR_Y + 60);
  ctx.fillStyle = '#5d5245';
  for (let r = 0; r < 5; r += 1) {
    for (let c = 0; c < 16; c += 1) {
      ctx.beginPath();
      ctx.ellipse(40 + c * 80 + (r % 2) * 40, FLOOR_Y - 40 + r * 34, 34, 12, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // The well: focal point.
  ctx.fillStyle = '#6b6258';
  ctx.beginPath();
  ctx.ellipse(300, 470, 78, 26, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#141021';
  ctx.beginPath();
  ctx.ellipse(300, 462, 62, 18, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#8d8578';
  ctx.fillRect(232, 380, 18, 90);
  ctx.fillRect(350, 380, 18, 90);
  ctx.fillStyle = '#5d4128';
  ctx.beginPath();
  ctx.moveTo(222, 392);
  ctx.lineTo(300, 330);
  ctx.lineTo(378, 392);
  ctx.closePath();
  ctx.fill();
  glow(ctx, 300, 400, 34, '#9fd8d2', 0.3 + 0.15 * Math.sin(time * 2.5));
  // Crank handle, turning once oiled.
  ctx.strokeStyle = '#c98f2e';
  ctx.lineWidth = 5;
  const crankAngle = state.flags.crankOiled ? time * 0.6 : -0.5;
  ctx.beginPath();
  ctx.moveTo(300, 392);
  ctx.lineTo(300 + Math.cos(crankAngle) * 34, 392 + Math.sin(crankAngle) * 34);
  ctx.stroke();
  // Fish cart, tipped.
  ctx.fillStyle = '#6b4a2f';
  ctx.save();
  ctx.translate(720, 470);
  ctx.rotate(-0.22);
  ctx.fillRect(-70, -26, 140, 52);
  ctx.restore();
  ctx.fillStyle = '#c98f2e';
  for (const [fx, fy] of [[660, 500], [700, 512], [760, 500], [790, 516]]) {
    ctx.beginPath();
    ctx.ellipse(fx, fy, 14, 5, 0.4, 0, Math.PI * 2);
    ctx.fill();
  }
  // Lane lamp, unlit.
  ctx.strokeStyle = '#2c1a12';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(520, 480);
  ctx.lineTo(520, 260);
  ctx.stroke();
  drawItemIcon(ctx, ITEM_LANTERN, 520, 240, 44);
  // Pier gate, iron and chained.
  ctx.fillStyle = '#2c2c34';
  for (let i = 0; i < 5; i += 1) ctx.fillRect(1150 + i * 18, 250, 8, 230);
  ctx.fillRect(1140, 250, 110, 10);
  ctx.fillRect(1140, 470, 110, 10);
  if (!state.flags.gateOpen) {
    ctx.strokeStyle = '#c98f2e';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(1195, 360, 16, 0, Math.PI * 2);
    ctx.stroke();
  } else {
    ctx.fillStyle = '#3fa7a0';
    ctx.font = 'bold 15px Georgia, serif';
    ctx.fillText('OPEN', 1172, 340);
  }
  drawBrann(ctx, 965, 445, time);
}

function paintPier(ctx, state, time) {
  const lit = state.flags.lanternLit;
  const sky = ctx.createLinearGradient(0, 0, 0, VIEW_HEIGHT);
  if (lit) {
    sky.addColorStop(0, '#2b3a5e');
    sky.addColorStop(0.55, '#8a6a4a');
    sky.addColorStop(1, '#3a2c1c');
  } else {
    sky.addColorStop(0, '#0e1226');
    sky.addColorStop(0.55, '#2c2440');
    sky.addColorStop(1, '#1a1426');
  }
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  stars(ctx, time, 40, 170);
  // Sea.
  const sea = ctx.createLinearGradient(0, 480, 0, VIEW_HEIGHT);
  sea.addColorStop(0, lit ? '#2c4a5e' : '#141a30');
  sea.addColorStop(1, '#0a0d1a');
  ctx.fillStyle = sea;
  ctx.fillRect(0, 480, VIEW_WIDTH, VIEW_HEIGHT - 480);
  ctx.strokeStyle = lit ? 'rgba(255,216,138,0.5)' : 'rgba(159,216,210,0.35)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 8; i += 1) {
    const yy = 510 + i * 24;
    const wob = Math.sin(time * 1.6 + i * 1.7) * 12;
    ctx.beginPath();
    ctx.moveTo(60 + i * 40 + wob, yy);
    ctx.lineTo(260 + i * 90 + wob, yy);
    ctx.stroke();
  }
  // The Great Lantern: the focal point of the whole game.
  const flick = lit ? 0.75 + 0.2 * Math.sin(time * 6) + 0.08 * Math.sin(time * 13) : 0.12;
  glow(ctx, 640, 290, lit ? 260 : 90, '#ffcf6e', flick);
  ctx.fillStyle = '#4a3421';
  ctx.fillRect(560, 470, 160, 26);
  ctx.fillStyle = '#6b4a2f';
  ctx.beginPath();
  ctx.moveTo(580, 470);
  ctx.lineTo(600, 330);
  ctx.lineTo(680, 330);
  ctx.lineTo(700, 470);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = lit ? '#ffe9a8' : '#2c2438';
  roundRect(ctx, 596, 220, 88, 110, 8);
  ctx.fill();
  ctx.fillStyle = '#3a2c1c';
  ctx.fillRect(590, 210, 100, 14);
  ctx.beginPath();
  ctx.moveTo(596, 210);
  ctx.lineTo(640, 160);
  ctx.lineTo(684, 210);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#2c1a12';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(596, 220);
  ctx.lineTo(596, 330);
  ctx.moveTo(684, 220);
  ctx.lineTo(684, 330);
  ctx.moveTo(640, 220);
  ctx.lineTo(640, 330);
  ctx.stroke();
  if (lit) {
    // Beams out to sea.
    ctx.globalAlpha = 0.16;
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath();
    ctx.moveTo(640, 275);
    ctx.lineTo(1280, 180);
    ctx.lineTo(1280, 380);
    ctx.closePath();
    ctx.fill();
    ctx.globalAlpha = 1;
  }
  // Progress pips on the lantern base: oil, spark, key.
  const p = lanternProgress(state);
  for (let i = 0; i < 3; i += 1) {
    ctx.fillStyle = i < p.done ? '#ffb84d' : '#3a2c1c';
    ctx.beginPath();
    ctx.arc(600 + i * 40, 508, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#c98f2e';
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  // Salt crates.
  ctx.fillStyle = '#6b4a2f';
  ctx.fillRect(170, 430, 90, 60);
  ctx.fillRect(190, 380, 70, 50);
  ctx.strokeStyle = '#4a2f1d';
  ctx.lineWidth = 3;
  ctx.strokeRect(170, 430, 90, 60);
  ctx.strokeRect(190, 380, 70, 50);
  // Rowboat.
  ctx.fillStyle = '#5d3a2e';
  ctx.beginPath();
  ctx.moveTo(1060, 520);
  ctx.lineTo(1200, 520);
  ctx.lineTo(1170, 548);
  ctx.lineTo(1090, 548);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#3a2c1c';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(1130, 520);
  ctx.lineTo(1130, 500);
  ctx.stroke();
  // Gull on its post.
  ctx.fillStyle = '#4a2f1d';
  ctx.fillRect(1008, 240, 10, 60);
  drawGull(ctx, 1013, 225, time);
  // Pier planks.
  ctx.fillStyle = '#5d4128';
  ctx.fillRect(0, 470, VIEW_WIDTH, 12);
  ctx.fillStyle = '#4a2f1d';
  for (let i = 0; i < 16; i += 1) ctx.fillRect(i * 80, 470, 3, 12);
}

// ---------------------------------------------------------------------------
// Hotspot markers, dialogue, inventory, chrome.
// ---------------------------------------------------------------------------

function paintHotspots(ctx, state, time) {
  const list = hotspotsFor(state);
  for (const h of list) {
    const hovered = state.hover && state.hover.id === h.id;
    const pulse = 0.45 + 0.2 * Math.sin(time * 3 + h.x);
    ctx.strokeStyle = hovered ? '#ffe9a8' : 'rgba(255,184,77,0.85)';
    ctx.lineWidth = hovered ? 4 : 2.5;
    ctx.globalAlpha = hovered ? 1 : pulse;
    ctx.beginPath();
    ctx.arc(h.x, h.y, h.r * (hovered ? 1.05 : 0.96), 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = 1;
    // A small sparkle at the hotspot's edge, so it reads as usable at a glance.
    const sx = h.x + Math.cos(time * 2 + h.y) * h.r * 0.7;
    const sy = h.y + Math.sin(time * 2 + h.y) * h.r * 0.7;
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath();
    ctx.arc(sx, sy, 3, 0, Math.PI * 2);
    ctx.fill();
    // Label pill above the hotspot.
    ctx.font = 'bold 15px Georgia, serif';
    const w = ctx.measureText(h.label).width + 18;
    const lx = Math.max(8, Math.min(VIEW_WIDTH - w - 8, h.x - w / 2));
    const ly = h.y - h.r - 30;
    ctx.fillStyle = hovered ? 'rgba(20,12,8,0.92)' : 'rgba(20,12,8,0.72)';
    roundRect(ctx, lx, ly, w, 24, 12);
    ctx.fill();
    ctx.fillStyle = hovered ? '#ffe9a8' : '#f3e6c8';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(h.label, lx + w / 2, ly + 13);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
  }
}

function paintDialogue(ctx, state) {
  if (!state.dialogue) return;
  const x = 90;
  const y = DIALOGUE_Y;
  const w = VIEW_WIDTH - 180;
  ctx.fillStyle = 'rgba(24,16,10,0.94)';
  roundRect(ctx, x, y, w, DIALOGUE_HEIGHT, 10);
  ctx.fill();
  ctx.strokeStyle = '#c98f2e';
  ctx.lineWidth = 2;
  roundRect(ctx, x, y, w, DIALOGUE_HEIGHT, 10);
  ctx.stroke();
  ctx.fillStyle = PALETTE.gold;
  ctx.font = 'bold 17px Georgia, serif';
  ctx.fillText(state.dialogue.speaker, x + 22, y + 28);
  ctx.fillStyle = PALETTE.parchment;
  ctx.font = '17px Georgia, serif';
  const lines = wrapText(ctx, state.dialogue.text, w - 44);
  lines.slice(0, 3).forEach((line, i) => {
    ctx.fillText(line, x + 22, y + 54 + i * 22);
  });
  ctx.fillStyle = PALETTE.parchmentDim;
  ctx.font = 'italic 13px Georgia, serif';
  ctx.fillText('click to continue', x + w - 130, y + DIALOGUE_HEIGHT - 12);
}

function paintInventory(ctx, state) {
  ctx.fillStyle = '#241a12';
  ctx.fillRect(0, INVENTORY_Y, VIEW_WIDTH, INVENTORY_HEIGHT);
  ctx.fillStyle = '#3a2c1c';
  ctx.fillRect(0, INVENTORY_Y, VIEW_WIDTH, 3);
  ctx.fillStyle = PALETTE.parchmentDim;
  ctx.font = 'bold 14px Georgia, serif';
  ctx.fillText('INVENTORY', 18, INVENTORY_Y + 38);
  const slotSize = 52;
  const startX = 150;
  for (let i = 0; i < 6; i += 1) {
    const sx = startX + i * (slotSize + 10);
    const sy = INVENTORY_Y + 6;
    const item = state.inventory[i];
    const selected = item && state.selectedItem === item;
    ctx.fillStyle = selected ? '#4a3416' : '#171008';
    roundRect(ctx, sx, sy, slotSize, slotSize, 8);
    ctx.fill();
    ctx.strokeStyle = selected ? '#ffb84d' : '#6b4a2f';
    ctx.lineWidth = selected ? 3 : 2;
    roundRect(ctx, sx, sy, slotSize, slotSize, 8);
    ctx.stroke();
    if (item) {
      drawItemIcon(ctx, item, sx + slotSize / 2, sy + slotSize / 2 - 4, 34);
      ctx.fillStyle = PALETTE.parchment;
      ctx.font = '10px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(ITEM_NAMES[item], sx + slotSize / 2, sy + slotSize - 4);
      ctx.textAlign = 'left';
    }
  }
  // Selected-item hint, right side.
  ctx.fillStyle = PALETTE.parchmentDim;
  ctx.font = 'italic 14px Georgia, serif';
  ctx.textAlign = 'right';
  if (state.selectedItem) {
    ctx.fillText(`Using: ${ITEM_NAMES[state.selectedItem]} — click a glowing spot`, VIEW_WIDTH - 18, INVENTORY_Y + 30);
    ctx.fillText('click the item again to put it away', VIEW_WIDTH - 18, INVENTORY_Y + 50);
  } else if (state.inventory.length > 0) {
    ctx.fillText('Click an item, then a glowing spot, to use it', VIEW_WIDTH - 18, INVENTORY_Y + 38);
  } else {
    ctx.fillText('Your pockets are empty — explore!', VIEW_WIDTH - 18, INVENTORY_Y + 38);
  }
  ctx.textAlign = 'left';
}

function paintChrome(ctx, state, time) {
  // Scene title + objective bar.
  ctx.fillStyle = 'rgba(16,10,8,0.78)';
  roundRect(ctx, 12, 10, VIEW_WIDTH - 24, 46, 10);
  ctx.fill();
  ctx.fillStyle = PALETTE.gold;
  ctx.font = 'bold 19px Georgia, serif';
  ctx.fillText(SCENE_TITLES[state.scene], 28, 39);
  ctx.fillStyle = PALETTE.parchment;
  ctx.font = '15px Georgia, serif';
  const obj = state.objective.length > 92 ? `${state.objective.slice(0, 92)}…` : state.objective;
  ctx.fillText(obj, 250, 39);
  // Lantern progress pips, top right.
  const p = lanternProgress(state);
  ctx.fillStyle = PALETTE.parchmentDim;
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText(`Lantern ${p.done}/3`, VIEW_WIDTH - 30, 30);
  ctx.textAlign = 'left';
  // Mute button.
  ctx.fillStyle = 'rgba(16,10,8,0.78)';
  roundRect(ctx, VIEW_WIDTH - 118, 62, 106, 28, 8);
  ctx.fill();
  ctx.fillStyle = PALETTE.parchment;
  ctx.font = '13px Georgia, serif';
  ctx.fillText(isMuted() ? 'Sound: off (M)' : 'Sound: on (M)', VIEW_WIDTH - 108, 81);
  // Toast.
  if (state.toast && state.toastTimer > 0) {
    ctx.font = 'bold 16px Georgia, serif';
    const w = ctx.measureText(state.toast).width + 28;
    ctx.fillStyle = 'rgba(20,12,8,0.9)';
    roundRect(ctx, (VIEW_WIDTH - w) / 2, 66, w, 32, 10);
    ctx.fill();
    ctx.fillStyle = PALETTE.goldSoft;
    ctx.textAlign = 'center';
    ctx.fillText(state.toast, VIEW_WIDTH / 2, 88);
    ctx.textAlign = 'left';
  }
  // Cursor label near the mouse.
  if (state.hover && state.hover.mouse) {
    const { x, y } = state.hover.mouse;
    const label = state.selectedItem
      ? `Use ${ITEM_NAMES[state.selectedItem]} on ${state.hover.label}`
      : state.hover.label;
    ctx.font = 'bold 14px Georgia, serif';
    const w = ctx.measureText(label).width + 18;
    ctx.fillStyle = 'rgba(20,12,8,0.92)';
    roundRect(ctx, x + 16, y + 14, w, 26, 8);
    ctx.fill();
    ctx.fillStyle = '#ffe9a8';
    ctx.fillText(label, x + 25, y + 32);
  }
}

function paintWin(ctx, state) {
  ctx.fillStyle = 'rgba(10,6,4,0.72)';
  ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  const w = 760;
  const h = 300;
  const x = (VIEW_WIDTH - w) / 2;
  const y = (VIEW_HEIGHT - h) / 2;
  ctx.fillStyle = '#241a12';
  roundRect(ctx, x, y, w, h, 14);
  ctx.fill();
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 3;
  roundRect(ctx, x, y, w, h, 14);
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.gold;
  ctx.font = 'bold 40px Georgia, serif';
  ctx.fillText('THE LIGHT RETURNS', VIEW_WIDTH / 2, y + 70);
  ctx.fillStyle = PALETTE.parchment;
  ctx.font = '19px Georgia, serif';
  ctx.fillText('The Great Lantern burns again, and every boat can find its way home.', VIEW_WIDTH / 2, y + 118);
  const minutes = Math.max(1, Math.round((state.wonAt - state.startedAt) / 60000));
  ctx.font = '16px Georgia, serif';
  ctx.fillText(`Mirell is saved in ${minutes} minute${minutes === 1 ? '' : 's'} and ${state.moves} moves.`, VIEW_WIDTH / 2, y + 152);
  ctx.fillStyle = PALETTE.parchmentDim;
  ctx.font = 'italic 16px Georgia, serif';
  ctx.fillText('“Oil, spark, key — three promises, kept.” — Old Maren', VIEW_WIDTH / 2, y + 186);
  ctx.fillStyle = PALETTE.gold;
  ctx.font = 'bold 18px Georgia, serif';
  ctx.fillText('Click anywhere to play again', VIEW_WIDTH / 2, y + 240);
  ctx.textAlign = 'left';
}

// ---------------------------------------------------------------------------
// Entry point: paint one frame.
// ---------------------------------------------------------------------------

export function render(ctx, state, time) {
  ctx.clearRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  if (state.scene === SCENE_LOFT) paintLoft(ctx, state, time);
  else if (state.scene === SCENE_LANE) paintLane(ctx, state, time);
  else paintPier(ctx, state, time);
  paintHotspots(ctx, state, time);
  // The player walks the floor line; draw her after the scenery.
  drawWren(ctx, state.playerX, state.playerY, state.playerFacing, state.walking, time);
  // Vignette for the painted look.
  const vig = ctx.createRadialGradient(640, 360, 320, 640, 360, 780);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(10,6,16,0.42)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  paintDialogue(ctx, state);
  paintInventory(ctx, state);
  paintChrome(ctx, state, time);
  if (state.won) paintWin(ctx, state);
}

/** Where the mute button lives, for input.js. */
export function muteButtonRect() {
  return { x: VIEW_WIDTH - 118, y: 62, w: 106, h: 28 };
}

/** Where the inventory slots live, for input.js. */
export function inventorySlotAt(x, y) {
  if (y < INVENTORY_Y + 6 || y > INVENTORY_Y + 58) return -1;
  const slotSize = 52;
  const startX = 150;
  const index = Math.floor((x - startX) / (slotSize + 10));
  if (index < 0 || index >= 6) return -1;
  const sx = startX + index * (slotSize + 10);
  if (x < sx || x > sx + slotSize) return -1;
  return index;
}

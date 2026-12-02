// render.js — every pixel of Sunloom Garden: the beds and their crops at
// each growth stage, the gardener with her tool in hand, the season
// calendar, the seed shelf and harvest basket, and the title, night and
// season-end screens. Canvas only; the page around it is a plain frame.

import { CROPS, CROP_ORDER, stageOf } from './crops.js';
import {
  W, H, TOP_BAR, CALENDAR, FIELD, bedRect, WELL, PANEL, TOOLS, toolRect,
  seedRowRect, seedBuyRect, BASKET, basketSellRect, ORDER_CARD, END_DAY,
  GOAL_BAR,
} from './layout.js';
import { GOAL_COINS } from './economy.js';

export const TITLE_START = { x: 490, y: 560, w: 300, h: 62 };
export const NIGHT_NEXT = { x: 490, y: 486, w: 300, h: 56 };
export const OVER_AGAIN = { x: 490, y: 600, w: 300, h: 58 };

const FONT = '"Segoe UI", "Helvetica Neue", Arial, sans-serif';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function text(ctx, s, x, y, size, color, align = 'left', bold = false) {
  ctx.fillStyle = color;
  ctx.font = `${bold ? '700 ' : ''}${size}px ${FONT}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(s, x, y);
}

// ------------------------------------------------------------- weather

export function drawWeatherGlyph(ctx, kind, cx, cy, s) {
  if (kind === 'sun') {
    ctx.strokeStyle = '#f5a623';
    ctx.lineWidth = 2.4;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * s * 0.62, cy + Math.sin(a) * s * 0.62);
      ctx.lineTo(cx + Math.cos(a) * s * 0.92, cy + Math.sin(a) * s * 0.92);
      ctx.stroke();
    }
    ctx.fillStyle = '#ffd94d';
    ctx.beginPath();
    ctx.arc(cx, cy, s * 0.5, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = kind === 'rain' ? '#7d99ae' : '#b9c8d2';
    ctx.beginPath();
    ctx.arc(cx - s * 0.34, cy + s * 0.1, s * 0.36, 0, Math.PI * 2);
    ctx.arc(cx + s * 0.05, cy - s * 0.16, s * 0.46, 0, Math.PI * 2);
    ctx.arc(cx + s * 0.42, cy + s * 0.12, s * 0.34, 0, Math.PI * 2);
    ctx.fill();
    if (kind === 'rain') {
      ctx.strokeStyle = '#57b7e8';
      ctx.lineWidth = 2;
      for (const dx of [-0.3, 0, 0.3]) {
        ctx.beginPath();
        ctx.moveTo(cx + dx * s, cy + s * 0.5);
        ctx.lineTo(cx + dx * s - s * 0.12, cy + s * 0.85);
        ctx.stroke();
      }
    }
  }
}

// ------------------------------------------------------------- crops

function drawLeaves(ctx, x, y, s, color) {
  ctx.fillStyle = color;
  for (const [dx, dy, r] of [[-0.5, -0.2, 0.42], [0.5, -0.2, 0.42], [0, -0.55, 0.5], [-0.25, 0.15, 0.36], [0.25, 0.15, 0.36]]) {
    ctx.beginPath();
    ctx.ellipse(x + dx * s, y + dy * s, r * s, r * s * 0.55, dx, 0, Math.PI * 2);
    ctx.fill();
  }
}

// One plant of a crop at a growth stage, rooted at (x, y) in the soil.
export function drawPlant(ctx, cropId, stage, x, y, s, t) {
  const crop = CROPS[cropId];
  const sway = Math.sin(t * 1.6 + x * 0.05) * s * 0.03;
  if (stage === 0) {
    // Sprout: a pair of seed leaves on a thread of stem.
    ctx.strokeStyle = '#4da34f';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + sway, y - s * 0.3, x + sway, y - s * 0.42);
    ctx.stroke();
    ctx.fillStyle = '#6fce62';
    ctx.beginPath();
    ctx.ellipse(x + sway - s * 0.16, y - s * 0.46, s * 0.17, s * 0.09, -0.5, 0, Math.PI * 2);
    ctx.ellipse(x + sway + s * 0.16, y - s * 0.46, s * 0.17, s * 0.09, 0.5, 0, Math.PI * 2);
    ctx.fill();
    return;
  }
  if (stage === 1) {
    ctx.strokeStyle = '#3f9e4d';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + sway, y - s * 0.4, x + sway, y - s * 0.62);
    ctx.stroke();
    drawLeaves(ctx, x + sway, y - s * 0.55, s * 0.62, crop.leaf);
    return;
  }
  if (stage === 2) {
    ctx.strokeStyle = '#35793d';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + sway, y - s * 0.5, x + sway, y - s * 0.85);
    ctx.stroke();
    drawLeaves(ctx, x + sway, y - s * 0.7, s * 0.85, crop.leaf);
    // Pale buds: fruit on the way, not yet coloured.
    ctx.fillStyle = cropId === 'tomato' ? '#ffe066' : '#ffffff';
    ctx.globalAlpha = 0.85;
    for (const [dx, dy] of [[-0.3, -0.75], [0.28, -0.6], [0, -0.95]]) {
      ctx.beginPath();
      ctx.arc(x + sway + dx * s, y + dy * s, s * 0.09, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    return;
  }
  // Stage 3, mature: each crop shows itself.
  drawLeaves(ctx, x + sway, y - s * 0.62, s * 0.95, crop.leaf);
  ctx.fillStyle = crop.fruit;
  if (cropId === 'radish') {
    for (const dx of [-0.22, 0.2]) {
      ctx.beginPath();
      ctx.arc(x + dx * s, y - s * 0.06, s * 0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#f6f0e6';
      ctx.beginPath();
      ctx.arc(x + dx * s, y + s * 0.08, s * 0.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = crop.fruit;
    }
  } else if (cropId === 'carrot') {
    for (const dx of [-0.2, 0.18]) {
      ctx.beginPath();
      ctx.moveTo(x + dx * s - s * 0.1, y - s * 0.14);
      ctx.lineTo(x + dx * s + s * 0.1, y - s * 0.14);
      ctx.lineTo(x + dx * s, y + s * 0.16);
      ctx.closePath();
      ctx.fill();
    }
  } else if (cropId === 'tomato') {
    ctx.strokeStyle = '#7a5230';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x + s * 0.34, y);
    ctx.lineTo(x + s * 0.34, y - s * 1.05);
    ctx.stroke();
    for (const [dx, dy, r] of [[-0.25, -0.55, 0.17], [0.15, -0.8, 0.19], [0.32, -0.45, 0.15]]) {
      ctx.fillStyle = crop.fruit;
      ctx.beginPath();
      ctx.arc(x + sway + dx * s, y + dy * s, r * s, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.35)';
      ctx.beginPath();
      ctx.arc(x + sway + dx * s - r * s * 0.3, y + dy * s - r * s * 0.3, r * s * 0.35, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (cropId === 'pumpkin') {
    ctx.beginPath();
    ctx.ellipse(x, y - s * 0.16, s * 0.52, s * 0.4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#d98206';
    ctx.lineWidth = 2;
    for (const dx of [-0.26, 0, 0.26]) {
      ctx.beginPath();
      ctx.ellipse(x + dx * s, y - s * 0.16, s * 0.16, s * 0.38, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.fillStyle = '#35793d';
    ctx.fillRect(x - 3, y - s * 0.62, 6, s * 0.14);
  }
}

function drawWeeds(ctx, r, t) {
  ctx.strokeStyle = '#7a8c46';
  ctx.lineWidth = 2.2;
  const spots = [[r.x + 18, r.y + r.h - 14], [r.x + r.w - 20, r.y + 22], [r.x + r.w - 26, r.y + r.h - 18]];
  for (const [x, y] of spots) {
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + i * 4 + Math.sin(t * 2 + x) * 1.5, y - 9, x + i * 6, y - 14 - Math.abs(i) * -2);
      ctx.stroke();
    }
  }
}

function drawDead(ctx, r) {
  const cx = r.x + r.w / 2;
  const cy = r.y + r.h - 22;
  ctx.strokeStyle = '#8a6b45';
  ctx.lineWidth = 3;
  for (const dx of [-16, 0, 16]) {
    ctx.beginPath();
    ctx.moveTo(cx + dx, cy);
    ctx.quadraticCurveTo(cx + dx + 6, cy - 18, cx + dx + 12, cy - 26);
    ctx.stroke();
  }
}

// ------------------------------------------------------------- beds

function soilColor(moisture) {
  const wet = Math.min(1, moisture / 100);
  const r = Math.round(150 - wet * 62);
  const g = Math.round(102 - wet * 42);
  const b = Math.round(58 - wet * 26);
  return `rgb(${r},${g},${b})`;
}

function drawBed(ctx, garden, i, t) {
  const r = bedRect(i);
  const bed = garden.beds[i];
  // Wooden frame, then soil whose darkness tells the moisture at a glance.
  ctx.fillStyle = '#8a5a33';
  rr(ctx, r.x - 5, r.y - 5, r.w + 10, r.h + 10, 10);
  ctx.fill();
  ctx.fillStyle = soilColor(bed.moisture);
  rr(ctx, r.x, r.y, r.w, r.h, 7);
  ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.13)';
  ctx.lineWidth = 2;
  for (let row = 1; row < 3; row++) {
    ctx.beginPath();
    ctx.moveTo(r.x + 8, r.y + (r.h / 3) * row);
    ctx.lineTo(r.x + r.w - 8, r.y + (r.h / 3) * row);
    ctx.stroke();
  }
  if (bed.crop === 'dead') {
    drawDead(ctx, r);
  } else if (bed.crop) {
    const stage = stageOf(bed.progress);
    const spots = [[0.26, 0.68], [0.52, 0.6], [0.76, 0.7]];
    for (const [fx, fy] of spots) {
      drawPlant(ctx, bed.crop, stage, r.x + r.w * fx, r.y + r.h * fy, 44, t + i);
    }
    if (bed.progress >= 1) {
      // Mature crops gently sparkle: harvest me.
      const tw = 0.5 + 0.5 * Math.sin(t * 3 + i * 1.7);
      ctx.fillStyle = `rgba(255,236,150,${0.35 + 0.4 * tw})`;
      for (const [fx, fy] of [[0.3, 0.3], [0.68, 0.22]]) {
        const sx = r.x + r.w * fx;
        const sy = r.y + r.h * fy;
        ctx.beginPath();
        ctx.moveTo(sx, sy - 6);
        ctx.lineTo(sx + 2, sy - 2);
        ctx.lineTo(sx + 6, sy);
        ctx.lineTo(sx + 2, sy + 2);
        ctx.lineTo(sx, sy + 6);
        ctx.lineTo(sx - 2, sy + 2);
        ctx.lineTo(sx - 6, sy);
        ctx.lineTo(sx - 2, sy - 2);
        ctx.closePath();
        ctx.fill();
      }
    }
    // A thin growth bar under a growing crop.
    if (bed.progress < 1) {
      ctx.fillStyle = 'rgba(0,0,0,0.3)';
      rr(ctx, r.x + 10, r.y + r.h - 12, r.w - 20, 5, 2.5);
      ctx.fill();
      ctx.fillStyle = '#8fd07a';
      rr(ctx, r.x + 10, r.y + r.h - 12, (r.w - 20) * bed.progress, 5, 2.5);
      ctx.fill();
    }
  }
  if (bed.weed) drawWeeds(ctx, r, t);
  // Moisture droplet meter, top-left corner of the bed.
  const mx = r.x + 10;
  const my = r.y + 10;
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  rr(ctx, mx - 4, my - 4, 52, 13, 6);
  ctx.fill();
  ctx.fillStyle = bed.moisture < 25 ? '#e86a5e' : '#57b7e8';
  rr(ctx, mx, my, 44 * (bed.moisture / 100), 5, 2.5);
  ctx.fill();
  if (bed.crop && bed.crop !== 'dead' && bed.dryDays > 0) {
    text(ctx, 'thirsty!', r.x + r.w - 8, r.y + 14, 12, '#ffb0a5', 'right', true);
  }
}

// ------------------------------------------------------------- gardener

export function drawToolIcon(ctx, tool, cx, cy, s, canLevel) {
  if (tool === 'water') {
    // The watering can, tilted ready to pour.
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(-0.18);
    ctx.fillStyle = '#3f9fd8';
    rr(ctx, -s * 0.42, -s * 0.26, s * 0.72, s * 0.52, s * 0.1);
    ctx.fill();
    ctx.beginPath(); // spout
    ctx.moveTo(-s * 0.42, -s * 0.1);
    ctx.lineTo(-s * 0.78, s * 0.18);
    ctx.lineTo(-s * 0.62, s * 0.3);
    ctx.lineTo(-s * 0.3, s * 0.05);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath(); // rose head
    ctx.arc(-s * 0.72, s * 0.24, s * 0.13, 0, Math.PI * 2);
    ctx.fillStyle = '#2c7fb0';
    ctx.fill();
    ctx.strokeStyle = '#2c7fb0'; // handle
    ctx.lineWidth = s * 0.09;
    ctx.beginPath();
    ctx.arc(s * 0.05, -s * 0.28, s * 0.3, Math.PI, 0);
    ctx.stroke();
    // Water level window
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    rr(ctx, s * 0.12, -s * 0.18, s * 0.12, s * 0.36, s * 0.05);
    ctx.fill();
    ctx.fillStyle = '#57b7e8';
    const h = s * 0.36 * (canLevel ?? 1);
    rr(ctx, s * 0.12, -s * 0.18 + (s * 0.36 - h), s * 0.12, h, s * 0.05);
    ctx.fill();
    ctx.restore();
  } else if (tool === 'seed') {
    ctx.fillStyle = '#b5793a';
    rr(ctx, cx - s * 0.34, cy - s * 0.3, s * 0.68, s * 0.62, s * 0.12);
    ctx.fill();
    ctx.fillStyle = '#8a5a33';
    rr(ctx, cx - s * 0.34, cy - s * 0.3, s * 0.68, s * 0.16, s * 0.08);
    ctx.fill();
    ctx.fillStyle = '#ffe9b0';
    for (const [dx, dy] of [[-0.14, 0.05], [0.1, 0.12], [0, -0.02]]) {
      ctx.beginPath();
      ctx.ellipse(cx + dx * s, cy + dy * s, s * 0.07, s * 0.05, 0.6, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (tool === 'hoe') {
    ctx.strokeStyle = '#8a5a33';
    ctx.lineWidth = s * 0.11;
    ctx.beginPath();
    ctx.moveTo(cx - s * 0.3, cy + s * 0.42);
    ctx.lineTo(cx + s * 0.28, cy - s * 0.3);
    ctx.stroke();
    ctx.fillStyle = '#9aa5ad';
    ctx.beginPath();
    ctx.moveTo(cx + s * 0.1, cy - s * 0.42);
    ctx.lineTo(cx + s * 0.48, cy - s * 0.3);
    ctx.lineTo(cx + s * 0.3, cy - s * 0.08);
    ctx.lineTo(cx + s * 0.16, cy - s * 0.2);
    ctx.closePath();
    ctx.fill();
  } else if (tool === 'harvest') {
    // A pair of gardening gloves.
    ctx.fillStyle = '#e8a13a';
    for (const f of [-1, 1]) {
      ctx.save();
      ctx.translate(cx + f * s * 0.2, cy);
      ctx.rotate(f * 0.15);
      rr(ctx, -s * 0.13, -s * 0.1, s * 0.26, s * 0.44, s * 0.1);
      ctx.fill();
      for (let i = -1; i <= 1; i++) {
        rr(ctx, i * s * 0.09 - s * 0.035, -s * 0.34, s * 0.07, s * 0.26, s * 0.03);
        ctx.fill();
      }
      ctx.restore();
    }
  }
}

function drawGardener(ctx, g, t) {
  const bobY = Math.sin(g.bob) * (g.current ? 2.2 : 1);
  const x = g.x;
  const y = g.y + bobY;
  // Shadow
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  ctx.beginPath();
  ctx.ellipse(x, g.y + 26, 20, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  // Boots and dress
  ctx.fillStyle = '#5b4a8a';
  ctx.beginPath();
  ctx.moveTo(x - 13, y + 24);
  ctx.lineTo(x - 8, y - 6);
  ctx.lineTo(x + 8, y - 6);
  ctx.lineTo(x + 13, y + 24);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#3d3358';
  ctx.fillRect(x - 13, y + 22, 10, 6);
  ctx.fillRect(x + 3, y + 22, 10, 6);
  // Head and straw hat
  ctx.fillStyle = '#f2c79b';
  ctx.beginPath();
  ctx.arc(x, y - 16, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8c35a';
  ctx.beginPath();
  ctx.ellipse(x, y - 22, 17, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x, y - 24, 8.5, Math.PI, 0);
  ctx.fill();
  // The tool in hand, out in front where everyone can see it.
  const hx = x + g.facing * 22;
  const hy = y + 2 + (g.working() ? Math.sin(t * 26) * 2.5 : 0);
  drawToolIcon(ctx, g.tool, hx, hy, 34, g.canLevel);
  // Particles and popups ride on top of the scene.
  for (const p of g.particles) {
    ctx.globalAlpha = 1 - p.t / p.life;
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  for (const p of g.popups) {
    ctx.globalAlpha = 1 - p.t / p.life;
    text(ctx, p.text, p.x, p.y, 17, p.color, 'center', true);
  }
  ctx.globalAlpha = 1;
}

// ------------------------------------------------------------- chrome

function drawTopBar(ctx, game) {
  ctx.fillStyle = '#2e4a2a';
  ctx.fillRect(TOP_BAR.x, TOP_BAR.y, TOP_BAR.w, TOP_BAR.h);
  text(ctx, 'SUNLOOM', 24, 24, 21, '#ffe9b0', 'left', true);
  text(ctx, 'GARDEN', 24, 46, 13, '#b9d99a', 'left', true);
  const g = game.garden;
  // Season calendar: 28 cells, weather dealt for the whole spring.
  for (let d = 1; d <= 28; d++) {
    const cx = CALENDAR.x + (d - 1) * (CALENDAR.cell + CALENDAR.gap);
    const isToday = d === g.day && game.phase !== 'over';
    const past = d < g.day;
    ctx.fillStyle = isToday ? '#ffd94d' : past ? 'rgba(255,255,255,0.14)' : 'rgba(255,255,255,0.3)';
    rr(ctx, cx, CALENDAR.y, CALENDAR.cell, CALENDAR.h, 5);
    ctx.fill();
    ctx.globalAlpha = past ? 0.45 : 1;
    drawWeatherGlyph(ctx, g.weather[d - 1], cx + CALENDAR.cell / 2, CALENDAR.y + 17, 13);
    ctx.globalAlpha = 1;
    text(ctx, String(d), cx + CALENDAR.cell / 2, CALENDAR.y + 36, 9.5, isToday ? '#5e3d20' : '#e8f2dc', 'center', isToday);
  }
  text(ctx, `Day ${Math.min(g.day, 28)} · ${g.weatherToday().name}`, 1128, 20, 14, '#e8f2dc', 'right', true);
  // Coins with a little coin disc.
  ctx.fillStyle = '#ffd94d';
  ctx.beginPath();
  ctx.arc(1052, 44, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#b57f06';
  text(ctx, 'c', 1052, 44.5, 11, '#b57f06', 'center', true);
  text(ctx, String(game.economy.coins), 1068, 44, 17, '#ffe9b0', 'left', true);
  // End Day button.
  const canEnd = game.phase === 'play';
  ctx.fillStyle = canEnd ? '#e8a13a' : 'rgba(255,255,255,0.2)';
  rr(ctx, END_DAY.x, END_DAY.y, END_DAY.w, END_DAY.h, 9);
  ctx.fill();
  text(ctx, 'End Day »', END_DAY.x + END_DAY.w / 2, END_DAY.y + END_DAY.h / 2, 16, canEnd ? '#40280a' : '#cccccc', 'center', true);
}

function drawWell(ctx, game, t) {
  const r = WELL;
  ctx.fillStyle = '#7d8891';
  rr(ctx, r.x, r.y + 34, r.w, r.h - 34, 10);
  ctx.fill();
  ctx.fillStyle = '#5d686f';
  for (let i = 0; i < 3; i++) ctx.fillRect(r.x + 8 + i * 38, r.y + 44, 26, r.h - 56);
  ctx.fillStyle = '#8a5a33';
  ctx.fillRect(r.x + 8, r.y + 16, 10, 30);
  ctx.fillRect(r.x + r.w - 18, r.y + 16, 10, 30);
  ctx.fillRect(r.x, r.y + 8, r.w, 12);
  // Bucket of water, forever full.
  ctx.fillStyle = '#57b7e8';
  ctx.beginPath();
  ctx.ellipse(r.x + r.w / 2, r.y + 42, 30, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  text(ctx, 'WELL', r.x + r.w / 2, r.y + r.h - 12, 13, '#ffffff', 'center', true);
  text(ctx, 'click to refill the can', r.x + r.w / 2, r.y + r.h + 14, 12.5, '#40603a', 'center');
  // Can gauge beside the well.
  text(ctx, `Can: ${'💧'.repeat(0)}${game.can}/6`, r.x + 158, r.y + 60, 15, '#2c5d80', 'left', true);
}

function drawPanel(ctx, game) {
  const p = PANEL;
  ctx.fillStyle = 'rgba(255,251,238,0.96)';
  rr(ctx, p.x, p.y, p.w, p.h, 14);
  ctx.fill();
  ctx.strokeStyle = '#cbb98a';
  ctx.lineWidth = 2;
  rr(ctx, p.x, p.y, p.w, p.h, 14);
  ctx.stroke();
  text(ctx, 'IN HAND', p.x + 20, p.y + 26, 14, '#7a6a45', 'left', true);
  text(ctx, game.tool === 'seed' ? `Planting: ${CROPS[game.selectedSeed].name}` : ' ', p.x + p.w - 20, p.y + 26, 13.5, '#7a6a45', 'right');
  for (const tool of TOOLS) {
    const r = toolRect(tool);
    const active = game.tool === tool;
    ctx.fillStyle = active ? '#ffd94d' : '#f0e7cd';
    rr(ctx, r.x, r.y, r.w, r.h, 10);
    ctx.fill();
    if (active) {
      ctx.strokeStyle = '#b57f06';
      ctx.lineWidth = 2.5;
      rr(ctx, r.x, r.y, r.w, r.h, 10);
      ctx.stroke();
    }
    drawToolIcon(ctx, tool, r.x + 27, r.y + r.h / 2, 28, game.can / 6);
    text(ctx, tool === 'seed' ? 'Seed' : tool === 'water' ? 'Water' : tool === 'hoe' ? 'Hoe' : 'Harvest', r.x + 48, r.y + r.h / 2, 13.5, '#5e4a26', 'left', true);
    if (tool === 'water') text(ctx, `${game.can}/6`, r.x + r.w - 8, r.y + 14, 12, '#2c7fb0', 'right', true);
  }
  // Seed shelf: what you hold, what it costs, what it pays.
  text(ctx, 'SEED SHELF — click a row to hold it, + buys a seed', p.x + 20, p.y + 138, 12.5, '#7a6a45', 'left', true);
  CROP_ORDER.forEach((id, i) => {
    const crop = CROPS[id];
    const r = seedRowRect(i);
    const held = game.tool === 'seed' && game.selectedSeed === id;
    ctx.fillStyle = held ? '#ffe9a8' : '#f7efdb';
    rr(ctx, r.x, r.y, r.w, r.h, 9);
    ctx.fill();
    drawPlant(ctx, id, 3, r.x + 30, r.y + r.h - 10, 26, 0);
    text(ctx, crop.name, r.x + 58, r.y + 16, 15, '#43331a', 'left', true);
    text(ctx, `${crop.growDays} days · sells ${crop.sellPrice}c · thirst ${crop.thirst}`, r.x + 58, r.y + 38, 12, '#8a795a', 'left');
    text(ctx, `×${game.economy.seeds[id]}`, r.x + r.w - 92, r.y + 26, 18, game.economy.seeds[id] > 0 ? '#35793d' : '#c0392b', 'right', true);
    const b = seedBuyRect(i);
    const afford = game.economy.coins >= crop.seedCost;
    ctx.fillStyle = afford ? '#57b24a' : '#cccccc';
    rr(ctx, b.x, b.y, b.w, b.h, 8);
    ctx.fill();
    text(ctx, `+ ${crop.seedCost}c`, b.x + b.w / 2, b.y + b.h / 2, 14, '#ffffff', 'center', true);
  });
  // Basket: the harvest inventory.
  const bk = BASKET;
  text(ctx, 'HARVEST BASKET', bk.x, bk.y - 4, 12.5, '#7a6a45', 'left', true);
  ctx.fillStyle = '#f7efdb';
  rr(ctx, bk.x, bk.y + 8, bk.w, bk.h - 8, 9);
  ctx.fill();
  const parts = CROP_ORDER.filter((id) => game.economy.basket[id] > 0)
    .map((id) => `${CROPS[id].name.split(' ')[1]} ×${game.economy.basket[id]}`);
  text(ctx, parts.length ? parts.join('   ') : 'Nothing picked yet — click a golden crop with Harvest.', bk.x + 14, bk.y + 28, 14, '#43331a', 'left');
  const sv = basketSellRect();
  const val = game.economy.basketValue();
  ctx.fillStyle = val > 0 ? '#e8a13a' : '#cccccc';
  rr(ctx, sv.x, sv.y + 8, sv.w, sv.h, 8);
  ctx.fill();
  text(ctx, `Sell ${val}c`, sv.x + sv.w / 2, sv.y + 8 + sv.h / 2, 14, val > 0 ? '#40280a' : '#888888', 'center', true);
  // Market order card.
  const oc = ORDER_CARD;
  text(ctx, 'MARKET ORDER', oc.x, oc.y - 2, 12.5, '#7a6a45', 'left', true);
  ctx.fillStyle = game.economy.orderReady() ? '#dff2d8' : '#f7efdb';
  rr(ctx, oc.x, oc.y + 10, oc.w, oc.h - 10, 9);
  ctx.fill();
  const o = game.economy.order;
  if (o) {
    drawPlant(ctx, o.cropId, 3, oc.x + 30, oc.y + oc.h - 16, 28, 0);
    text(ctx, `The village shop wants ${o.count} × ${CROPS[o.cropId].name}`, oc.x + 58, oc.y + 30, 14.5, '#43331a', 'left', true);
    text(ctx, `Pays ${o.reward}c · in basket: ${game.economy.basket[o.cropId]}/${o.count} · ${o.expiresDay - game.garden.day + 1} days left`, oc.x + 58, oc.y + 54, 12.5, '#8a795a', 'left');
    if (game.economy.orderReady()) text(ctx, 'Click this card to deliver »', oc.x + 58, oc.y + 76, 13, '#35793d', 'left', true);
  } else {
    text(ctx, 'No order today. The shop posts a new one most mornings.', oc.x + 14, oc.y + 44, 13.5, '#8a795a', 'left');
  }
}

function drawGoal(ctx, game) {
  const r = GOAL_BAR;
  ctx.fillStyle = 'rgba(255,251,238,0.9)';
  rr(ctx, r.x, r.y, r.w, r.h, 9);
  ctx.fill();
  const frac = Math.min(1, game.economy.coins / GOAL_COINS);
  ctx.fillStyle = '#ffd94d';
  rr(ctx, r.x + 4, r.y + 4, (r.w - 8) * frac, r.h - 8, 6);
  ctx.fill();
  text(ctx, `Golden Trowel goal: ${game.economy.coins} / ${GOAL_COINS} coins by Day 28`, r.x + 14, r.y + r.h / 2, 14, '#5e4a26', 'left', true);
  if (game.message) {
    text(ctx, game.message, 756, r.y + r.h / 2 + 2, 15, '#2e4a2a', 'left', true);
  }
}

// ------------------------------------------------------------- screens

function drawTitle(ctx, game) {
  ctx.fillStyle = 'rgba(38,64,32,0.55)';
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#fffbee';
  rr(ctx, 340, 130, 600, 500, 20);
  ctx.fill();
  text(ctx, 'SUNLOOM GARDEN', 640, 205, 46, '#2e4a2a', 'center', true);
  text(ctx, 'One spring. Twelve beds. A Golden Trowel to win.', 640, 248, 17, '#7a6a45', 'center');
  // A little showcase row of the four crops, full grown.
  CROP_ORDER.forEach((id, i) => {
    drawPlant(ctx, id, 3, 460 + i * 120, 340, 54, 0);
    text(ctx, CROPS[id].name, 460 + i * 120, 372, 12.5, '#43331a', 'center', true);
  });
  text(ctx, 'Plant with the Seed tool, keep soil moist with the Watering Can,', 640, 420, 15.5, '#43331a', 'center');
  text(ctx, 'hoe the weeds, harvest what glitters gold, and sell to the village.', 640, 446, 15.5, '#43331a', 'center');
  text(ctx, 'Crops grow at dawn if the soil stayed wet enough — plan around the calendar.', 640, 472, 15.5, '#43331a', 'center');
  if (game.best > 0) text(ctx, `Best season so far: ${game.best} coins`, 640, 512, 15, '#b57f06', 'center', true);
  ctx.fillStyle = '#57b24a';
  rr(ctx, TITLE_START.x, TITLE_START.y, TITLE_START.w, TITLE_START.h, 12);
  ctx.fill();
  text(ctx, 'Start Planting', 640, TITLE_START.y + 31, 20, '#ffffff', 'center', true);
}

function drawNight(ctx, game) {
  ctx.fillStyle = 'rgba(20,28,48,0.62)';
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#fdfaf0';
  rr(ctx, 390, 220, 500, 330, 18);
  ctx.fill();
  const n = game.garden.lastNight || { grew: 0, matured: 0, died: 0, newWeeds: 0, rained: false };
  text(ctx, `Night falls on Day ${game.garden.day - 1}`, 640, 268, 24, '#2e3a5c', 'center', true);
  const lines = [];
  if (n.rained) lines.push('Rain soaked every bed for free.');
  lines.push(`${n.grew} crop${n.grew === 1 ? '' : 's'} grew in the dark.`);
  if (n.matured) lines.push(`${n.matured} crop${n.matured === 1 ? ' is' : 's are'} ripe and glittering.`);
  if (n.died) lines.push(`${n.died} crop${n.died === 1 ? '' : 's'} died of thirst.`);
  if (n.newWeeds) lines.push(`Weeds crept into ${n.newWeeds} bed${n.newWeeds === 1 ? '' : 's'}.`);
  if (!n.grew && !n.rained) lines.push('Nothing grew — the soil was too dry.');
  lines.forEach((s, i) => text(ctx, s, 640, 312 + i * 28, 16, '#43331a', 'center'));
  const nd = Math.min(game.garden.day, 28);
  text(ctx, `Tomorrow: Day ${nd}, ${game.garden.weatherOn(nd).name.toLowerCase()} skies.`, 640, 312 + lines.length * 28 + 12, 15, '#7a6a45', 'center');
  ctx.fillStyle = '#57b24a';
  rr(ctx, NIGHT_NEXT.x, NIGHT_NEXT.y, NIGHT_NEXT.w, NIGHT_NEXT.h, 12);
  ctx.fill();
  text(ctx, `Start Day ${nd}`, 640, NIGHT_NEXT.y + 28, 19, '#ffffff', 'center', true);
}

function drawOver(ctx, game) {
  ctx.fillStyle = 'rgba(38,64,32,0.6)';
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#fffbee';
  rr(ctx, 340, 120, 600, 540, 20);
  ctx.fill();
  if (game.won) {
    text(ctx, '🏆 THE GOLDEN TROWEL 🏆', 640, 190, 30, '#b57f06', 'center', true);
    text(ctx, 'The village names Sunloom the finest garden of spring.', 640, 232, 16, '#7a6a45', 'center');
  } else {
    text(ctx, 'THE SEASON ENDS', 640, 190, 30, '#2e4a2a', 'center', true);
    text(ctx, `The Trowel wanted ${GOAL_COINS} coins — a fine garden all the same.`, 640, 232, 16, '#7a6a45', 'center');
  }
  const e = game.economy;
  const rows = [
    ['Coins in purse', `${e.coins}c`],
    ['Lifetime earnings', `${e.earned}c`],
    ['Market orders delivered', String(e.ordersDone)],
    ['Best season (this gardener)', `${Math.max(game.best, e.coins)}c`],
  ];
  rows.forEach(([k, v], i) => {
    text(ctx, k, 470, 300 + i * 44, 17, '#43331a', 'left');
    text(ctx, v, 810, 300 + i * 44, 17, '#2e4a2a', 'right', true);
  });
  drawPlant(ctx, 'pumpkin', 3, 560, 560, 60, 0);
  drawPlant(ctx, 'tomato', 3, 640, 560, 60, 0);
  drawPlant(ctx, 'radish', 3, 720, 560, 60, 0);
  ctx.fillStyle = '#57b24a';
  rr(ctx, OVER_AGAIN.x, OVER_AGAIN.y, OVER_AGAIN.w, OVER_AGAIN.h, 12);
  ctx.fill();
  text(ctx, 'Plant Another Season', 640, OVER_AGAIN.y + 29, 19, '#ffffff', 'center', true);
}

// ------------------------------------------------------------- main draw

export function draw(ctx, game) {
  const t = game.time;
  // Sky and grass.
  const sky = ctx.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, '#a8d8f0');
  sky.addColorStop(0.12, '#cfeac0');
  sky.addColorStop(0.13, '#8fce62');
  sky.addColorStop(1, '#6cb84a');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);
  // A fence behind the beds.
  ctx.fillStyle = '#a9713f';
  ctx.fillRect(24, FIELD.y - 18, 700, 8);
  ctx.fillRect(24, FIELD.y - 4, 700, 6);
  for (let i = 0; i < 12; i++) ctx.fillRect(34 + i * 62, FIELD.y - 24, 8, 26);

  drawTopBar(ctx, game);
  for (let i = 0; i < 12; i++) drawBed(ctx, game.garden, i, t);
  drawWell(ctx, game, t);
  drawPanel(ctx, game);
  drawGoal(ctx, game);
  game.gardener.canLevel = game.can / 6;
  drawGardener(ctx, game.gardener, t);
  // Tool cursor follows the mouse over the field: the tool is in hand.
  if (game.phase === 'play' && game.mouse.inField) {
    drawToolIcon(ctx, game.tool, game.mouse.x + 16, game.mouse.y + 14, 30, game.can / 6);
  }
  if (game.phase === 'title') drawTitle(ctx, game);
  else if (game.phase === 'night') drawNight(ctx, game);
  else if (game.phase === 'over') drawOver(ctx, game);
}

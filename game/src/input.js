// input.js — mouse and keyboard for the garden. A click on a bed becomes
// a job for the gardener with the tool in hand; clicks on the panel pick
// tools, buy seeds, sell the basket and deliver orders. Keys 1-4 swap
// tools, Space ends the day, and the screens answer to clicks and Enter.

import {
  inRect, bedRect, WELL, TOOLS, toolRect, seedRowRect, seedBuyRect,
  basketSellRect, ORDER_CARD, END_DAY, FIELD,
} from './layout.js';
import { CROP_ORDER } from './crops.js';
import { TITLE_START, NIGHT_NEXT, OVER_AGAIN } from './render.js';

export function bindInput(canvas, game) {
  const toGame = (ev) => {
    const r = canvas.getBoundingClientRect();
    return {
      x: ((ev.clientX - r.left) / r.width) * 1280,
      y: ((ev.clientY - r.top) / r.height) * 800,
    };
  };

  canvas.addEventListener('pointermove', (ev) => {
    const p = toGame(ev);
    game.mouse.x = p.x;
    game.mouse.y = p.y;
    game.mouse.inField = p.y > 80 && p.x < 740 && game.phase === 'play';
  });

  canvas.addEventListener('pointerdown', (ev) => {
    const p = toGame(ev);
    game.mouse.x = p.x;
    game.mouse.y = p.y;
    if (game.phase === 'title') {
      if (inRect(p.x, p.y, TITLE_START)) game.startSeason();
      return;
    }
    if (game.phase === 'night') {
      if (inRect(p.x, p.y, NIGHT_NEXT)) game.startNextDay();
      return;
    }
    if (game.phase === 'over') {
      if (inRect(p.x, p.y, OVER_AGAIN)) game.resetSeason();
      return;
    }
    // Play phase.
    if (inRect(p.x, p.y, END_DAY)) {
      game.endDay();
      return;
    }
    for (const tool of TOOLS) {
      if (inRect(p.x, p.y, toolRect(tool))) {
        game.setTool(tool);
        return;
      }
    }
    for (let i = 0; i < CROP_ORDER.length; i++) {
      if (inRect(p.x, p.y, seedBuyRect(i))) {
        game.buySeed(CROP_ORDER[i]);
        return;
      }
      if (inRect(p.x, p.y, seedRowRect(i))) {
        game.selectedSeed = CROP_ORDER[i];
        game.setTool('seed');
        return;
      }
    }
    if (inRect(p.x, p.y, basketSellRect())) {
      game.sellBasket();
      return;
    }
    if (inRect(p.x, p.y, ORDER_CARD)) {
      game.deliverOrder();
      return;
    }
    if (inRect(p.x, p.y, WELL)) {
      game.refillCan();
      return;
    }
    for (let i = 0; i < 12; i++) {
      if (inRect(p.x, p.y, bedRect(i))) {
        game.useToolOnBed(i);
        return;
      }
    }
  });

  window.addEventListener('keydown', (ev) => {
    if (game.phase === 'title' && (ev.key === 'Enter' || ev.key === ' ')) game.startSeason();
    else if (game.phase === 'night' && (ev.key === 'Enter' || ev.key === ' ')) game.startNextDay();
    else if (game.phase === 'over' && (ev.key === 'Enter' || ev.key === ' ')) game.resetSeason();
    else if (game.phase === 'play') {
      if (ev.key === '1') game.setTool('seed');
      else if (ev.key === '2') game.setTool('water');
      else if (ev.key === '3') game.setTool('hoe');
      else if (ev.key === '4') game.setTool('harvest');
      else if (ev.key === ' ') {
        ev.preventDefault();
        game.endDay();
      }
    }
  });
}

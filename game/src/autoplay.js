// autoplay.js — the ?auto pilot and the ?shot showcase scenes.
// The pilot plays a sensible season by calling the game's own actions:
// deliver orders, harvest what glitters, hoe weeds, water what is dry,
// plant what the remaining days can still ripen, then sleep.
// The shot scenes arrange one honest moment of a season for the camera;
// every one of them is a state real play passes through.

import { CROPS, CROP_ORDER } from './crops.js';

export function createAutoplay(game) {
  let wait = 0;
  return {
    tick(dt) {
      wait -= dt;
      if (wait > 0) return;
      wait = 0.35;
      const g = game.garden;
      const e = game.economy;
      if (game.phase === 'title') {
        game.startSeason();
        return;
      }
      if (game.phase === 'night') {
        game.startNextDay();
        return;
      }
      if (game.phase !== 'play') return;
      // One decision per tick, in the order a gardener would make it.
      if (e.orderReady()) {
        game.deliverOrder();
        return;
      }
      if (e.basketValue() >= 24) {
        game.sellBasket();
        return;
      }
      if (game.gardener.busy()) return;
      for (let i = 0; i < 12; i++) {
        if (g.beds[i].crop && g.beds[i].progress >= 1) {
          game.setTool('harvest');
          game.useToolOnBed(i);
          return;
        }
      }
      for (let i = 0; i < 12; i++) {
        if (g.beds[i].weed || g.beds[i].crop === 'dead') {
          game.setTool('hoe');
          game.useToolOnBed(i);
          return;
        }
      }
      const dry = g.beds
        .map((b, i) => ({ b, i }))
        .filter(({ b }) => b.crop && b.moisture < 52)
        .sort((a, b) => a.b.moisture - b.b.moisture)[0];
      if (dry) {
        if (game.can <= 0) {
          game.refillCan();
        } else {
          game.setTool('water');
          game.useToolOnBed(dry.i);
        }
        return;
      }
      // Plant what the days left can still ripen, best schedule first,
      // using whatever seeds are actually in the pouch before buying.
      const daysLeft = 28 - g.day + 1;
      const pref = (daysLeft > 14
        ? ['pumpkin', 'tomato', 'carrot', 'radish']
        : daysLeft > 10
          ? ['tomato', 'carrot', 'radish']
          : daysLeft > 6
            ? ['carrot', 'radish']
            : ['radish']
      ).filter((id) => CROPS[id].growDays <= daysLeft);
      const empty = g.beds.findIndex((b) => !b.crop);
      if (empty >= 0 && pref.length) {
        const withSeed = pref.find((id) => e.seeds[id] > 0);
        if (withSeed) {
          game.selectedSeed = withSeed;
          game.setTool('seed');
          game.useToolOnBed(empty);
          return;
        }
        const buyable = pref.find((id) => e.coins > CROPS[id].seedCost + 10);
        if (buyable) {
          game.buySeed(buyable);
          return;
        }
      }
      if (e.basketValue() > 0) {
        game.sellBasket();
        return;
      }
      // Nothing left worth doing today: sleep, and let the dawn grow it.
      game.endDay();
    },
  };
}

// Arrange the showcase scenes. `n` is the ?shot number.
export function applyShotScene(game, n) {
  const g = game.garden;
  const e = game.economy;
  const set = (i, crop, progress, moisture, weed = false) => {
    g.beds[i].crop = crop;
    g.beds[i].progress = progress;
    g.beds[i].moisture = moisture;
    g.beds[i].weed = weed;
  };
  if (n === 2) {
    // Title over a young, hopeful garden.
    game.phase = 'title';
    set(0, 'radish', 0.5, 70);
    set(1, 'carrot', 0.3, 65);
    set(5, 'tomato', 0.2, 80);
    set(9, 'radish', 0.9, 60);
    return;
  }
  game.startSeason();
  if (n === 1) {
    // Mid-season, day 12: every stage of growth on the beds at once, the
    // gardener mid-water with the can in hand, an order on the board.
    g.day = 12;
    g.dayTime = 30;
    set(0, 'radish', 1, 62);
    set(1, 'carrot', 0.72, 58);
    set(2, 'tomato', 0.45, 74);
    set(3, 'pumpkin', 0.25, 66);
    set(4, 'radish', 0.5, 48);
    set(5, 'tomato', 1, 82);
    set(6, 'carrot', 0.15, 71);
    set(7, null, 0, 55, true);
    set(8, 'pumpkin', 0.8, 69);
    set(9, 'radish', 0.85, 44);
    set(10, 'carrot', 1, 77);
    set(11, 'tomato', 0.65, 52);
    e.coins = 86;
    e.seeds = { radish: 2, carrot: 1, tomato: 3, pumpkin: 1 };
    e.basket = { radish: 3, carrot: 0, tomato: 2, pumpkin: 0 };
    e.order = { cropId: 'tomato', count: 3, reward: 35, expiresDay: 16 };
    game.can = 4;
    game.tool = 'water';
    game.setTool('water');
    const c = { x: 36 + 2 * 176 + 79, y: 96 + 1 * 144 + 116 };
    game.gardener.x = c.x;
    game.gardener.y = c.y;
    game.gardener.burst(c.x - 20, c.y - 30, 'water', 14);
    game.message = 'Day 12 — the Sunpeach Tomatoes are drinking deep.';
    return;
  }
  if (n === 3) {
    // Harvest morning, day 15: gold on the beds, an order ready to go.
    g.day = 15;
    g.dayTime = 18;
    set(0, 'tomato', 1, 70);
    set(1, 'radish', 1, 64);
    set(2, 'carrot', 0.8, 58);
    set(3, 'pumpkin', 0.55, 72);
    set(4, 'carrot', 1, 67);
    set(5, 'tomato', 0.9, 49);
    set(6, 'radish', 0.4, 76);
    set(8, 'pumpkin', 1, 61);
    set(9, 'carrot', 0.3, 83);
    set(10, 'tomato', 1, 57);
    set(11, 'radish', 0.7, 68, true);
    e.coins = 118;
    e.seeds = { radish: 1, carrot: 2, tomato: 1, pumpkin: 0 };
    e.basket = { radish: 2, carrot: 1, tomato: 3, pumpkin: 0 };
    e.order = { cropId: 'tomato', count: 3, reward: 35, expiresDay: 17 };
    game.tool = 'harvest';
    game.setTool('harvest');
    game.gardener.x = 36 + 79;
    game.gardener.y = 96 + 116;
    game.gardener.burst(game.gardener.x + 10, game.gardener.y - 40, 'sparkle', 12);
    game.gardener.popup(game.gardener.x, game.gardener.y - 70, '+1 Sunpeach Tomato');
    game.message = 'The order is ready — click the order card to deliver.';
    return;
  }
  // n === 4: the season's end, and the Trowel is won.
  g.day = 28;
  set(0, 'pumpkin', 1, 66);
  set(1, 'tomato', 1, 72);
  set(4, 'carrot', 1, 60);
  set(5, 'radish', 1, 75);
  set(9, 'tomato', 0.9, 58);
  e.coins = 386;
  e.earned = 512;
  e.ordersDone = 5;
  e.order = null;
  game.won = true;
  game.best = Math.max(game.best, 386);
  game.phase = 'over';
}

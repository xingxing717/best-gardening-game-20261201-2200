// main.js — Sunloom Garden's conductor: the season's phases (title,
// working day, night summary, season's end), the gardener's jobs landing
// on the model, and the frame loop. Everything else lives in its own
// file; this one only ties them together.

import { Garden, DAY_SECONDS } from './garden.js';
import { Economy, GOAL_COINS } from './economy.js';
import { Gardener } from './gardener.js';
import { CROPS } from './crops.js';
import { makeRng } from './rng.js';
import { draw } from './render.js';
import { bindInput } from './input.js';
import { createAutoplay, applyShotScene } from './autoplay.js';
import { sfx } from './sound.js';
import { bedCenter } from './layout.js';

const CAN_MAX = 6;
const WATER_PER_USE = 46;

export class Game {
  constructor(seed) {
    this.seed = seed;
    this.phase = 'title';
    this.time = 0;
    this.message = '';
    this.mouse = { x: 0, y: 0, inField: false };
    this.best = Number(localStorage.getItem('sunloom-garden-best') || 0);
    this.resetSeason();
  }

  resetSeason() {
    this.garden = new Garden(this.seed);
    this.economy = new Economy(makeRng(this.seed + 77));
    this.gardener = new Gardener();
    this.tool = 'seed';
    this.gardener.tool = 'seed';
    this.selectedSeed = 'radish';
    this.can = CAN_MAX;
    this.won = false;
    if (this.phase === 'over') this.phase = 'title';
  }

  startSeason() {
    if (this.phase === 'title') this.phase = 'play';
  }

  setTool(tool) {
    this.tool = tool;
    this.gardener.tool = tool;
  }

  say(msg) {
    this.message = msg;
  }

  buySeed(cropId) {
    if (this.economy.buySeed(cropId)) {
      sfx.coin();
      this.say(`Bought a ${CROPS[cropId].name} seed.`);
    } else {
      sfx.error();
      this.say(`Not enough coins for a ${CROPS[cropId].name} seed.`);
    }
  }

  sellBasket() {
    const value = this.economy.sellBasket();
    if (value > 0) {
      sfx.coin();
      this.gardener.popup(1010, 480, `+${value}c`);
      this.say(`Sold the basket for ${value} coins.`);
    }
  }

  deliverOrder() {
    const reward = this.economy.deliverOrder();
    if (reward > 0) {
      sfx.coin();
      this.gardener.popup(1010, 620, `+${reward}c`);
      this.say('Order delivered. The village shop is pleased.');
    } else if (this.economy.order) {
      this.say('The basket does not hold the order yet.');
    }
  }

  refillCan() {
    if (this.can >= CAN_MAX) {
      this.say('The can is already full.');
      return;
    }
    this.gardener.enqueue(-1, 'refill');
  }

  // A click on a bed becomes a job for the gardener with the tool in hand.
  useToolOnBed(i) {
    const bed = this.garden.beds[i];
    if (this.tool === 'seed') {
      if (bed.crop) {
        this.say('That bed is taken — pick an empty one.');
        sfx.error();
        return;
      }
      if (this.economy.seeds[this.selectedSeed] <= 0) {
        this.say(`No ${CROPS[this.selectedSeed].name} seeds left — buy one on the shelf.`);
        sfx.error();
        return;
      }
      this.gardener.enqueue(i, 'plant');
    } else if (this.tool === 'water') {
      this.gardener.enqueue(i, 'water');
    } else if (this.tool === 'hoe') {
      if (bed.weed || bed.crop === 'dead') this.gardener.enqueue(i, 'hoe');
      else this.say('Nothing to hoe in that bed.');
    } else if (this.tool === 'harvest') {
      if (bed.crop && bed.progress >= 1) this.gardener.enqueue(i, 'harvest');
      else this.say('Nothing ripe in that bed yet — ripe crops glitter.');
    }
  }

  // A job lands: the model changes, the effects fire, all at once.
  applyJob(job) {
    const g = this.garden;
    const e = this.economy;
    if (job.action === 'refill') {
      this.can = CAN_MAX;
      this.gardener.burst(112, 620, 'water', 12);
      sfx.water();
      this.say('Can refilled at the well.');
      return;
    }
    const c = bedCenter(job.bed);
    if (job.action === 'plant') {
      const cropId = this.selectedSeed;
      if (!g.beds[job.bed].crop && e.takeSeed(cropId) && g.plant(job.bed, cropId)) {
        this.gardener.burst(c.x, c.y + 10, 'soil', 8);
        sfx.plant();
        this.say(`Planted ${CROPS[cropId].name} — it ripens in ${CROPS[cropId].growDays} watered days.`);
      }
    } else if (job.action === 'water') {
      if (this.can <= 0) {
        this.say('The can is empty — click the well to refill.');
        sfx.error();
        return;
      }
      this.can--;
      g.water(job.bed, WATER_PER_USE);
      this.gardener.burst(c.x, c.y - 6, 'water', 14);
      sfx.water();
    } else if (job.action === 'hoe') {
      if (g.clearWeed(job.bed)) {
        this.gardener.burst(c.x, c.y, 'leaf', 10);
        sfx.hoe();
        this.say('Weeds hoed out — the crop can breathe again.');
      } else if (g.clearDead(job.bed)) {
        this.gardener.burst(c.x, c.y, 'soil', 10);
        sfx.hoe();
        this.say('Cleared the withered crop. The bed is free again.');
      }
    } else if (job.action === 'harvest') {
      const id = g.harvest(job.bed);
      if (id) {
        e.addHarvest(id);
        this.gardener.burst(c.x, c.y - 16, 'sparkle', 12);
        this.gardener.popup(c.x, c.y - 46, `+1 ${CROPS[id].name.split(' ')[1]}`);
        sfx.harvest();
      }
    }
  }

  endDay() {
    if (this.phase !== 'play') return;
    const g = this.garden;
    if (g.day >= 28) {
      // The last dawn: the basket goes to market one final time.
      this.economy.sellBasket();
      g.rollover();
      this.finishSeason();
      return;
    }
    g.rollover();
    sfx.dawn();
    this.phase = 'night';
  }

  startNextDay() {
    if (this.phase !== 'night') return;
    this.economy.maybeNewOrder(this.garden.day);
    this.phase = 'play';
  }

  finishSeason() {
    this.won = this.economy.coins >= GOAL_COINS;
    this.best = Math.max(this.best, this.economy.coins);
    localStorage.setItem('sunloom-garden-best', String(this.best));
    this.phase = 'over';
  }

  update(dt) {
    this.time += dt;
    if (this.phase === 'play') {
      this.garden.tick(dt);
      if (this.garden.dayTime >= DAY_SECONDS) this.endDay();
    }
    this.gardener.update(dt, (job) => this.applyJob(job));
  }

  debugState() {
    return {
      phase: this.phase,
      day: this.garden.day,
      coins: this.economy.coins,
      basket: this.economy.basketValue(),
      can: this.can,
      planted: this.garden.beds.filter((b) => b.crop).length,
      mature: this.garden.beds.filter((b) => b.crop && b.progress >= 1).length,
      won: this.won,
    };
  }
}

// ------------------------------------------------------------- boot

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') || 11);
const fast = Math.max(1, Number(params.get('fast') || 1));
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const game = new Game(seed);
bindInput(canvas, game);

const shot = params.get('shot');
if (shot) {
  applyShotScene(game, Number(shot));
} else if (params.get('auto')) {
  game.autoplay = createAutoplay(game);
}
window.__game = game;

let last = performance.now();
function frame(now) {
  const rawDt = Math.min(0.1, (now - last) / 1000);
  last = now;
  const dt = rawDt * fast;
  if (game.autoplay) game.autoplay.tick(dt);
  game.update(dt);
  draw(ctx, game);
  window.__debugState = game.debugState();
  if (shot) window.__shotReady = true;
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

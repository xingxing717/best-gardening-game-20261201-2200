// economy.js — coins, the seed shelf, the harvest basket and the market
// order board. The season's goal: hold GOAL_COINS coins by the last dawn
// and take home the Golden Trowel.

import { CROPS, CROP_ORDER } from './crops.js';
import { rngInt, rngPick } from './rng.js';

export const GOAL_COINS = 350;
export const START_COINS = 24;

export class Economy {
  constructor(rng) {
    this.rng = rng;
    this.coins = START_COINS;
    this.seeds = { radish: 4, carrot: 3, tomato: 2, pumpkin: 1 };
    this.basket = { radish: 0, carrot: 0, tomato: 0, pumpkin: 0 };
    this.earned = 0; // lifetime coins earned, for the end-of-season card
    this.order = null;
    this.ordersDone = 0;
    this.maybeNewOrder(1, true);
  }

  buySeed(cropId) {
    const cost = CROPS[cropId].seedCost;
    if (this.coins < cost) return false;
    this.coins -= cost;
    this.seeds[cropId]++;
    return true;
  }

  takeSeed(cropId) {
    if (this.seeds[cropId] <= 0) return false;
    this.seeds[cropId]--;
    return true;
  }

  addHarvest(cropId) {
    this.basket[cropId]++;
  }

  basketCount() {
    return CROP_ORDER.reduce((n, id) => n + this.basket[id], 0);
  }

  basketValue() {
    return CROP_ORDER.reduce((n, id) => n + this.basket[id] * CROPS[id].sellPrice, 0);
  }

  sellBasket() {
    const value = this.basketValue();
    if (value <= 0) return 0;
    this.coins += value;
    this.earned += value;
    for (const id of CROP_ORDER) this.basket[id] = 0;
    return value;
  }

  // A market order: the village shop wants a few of one crop and pays
  // half as much again, plus a small bonus, if the basket delivers.
  maybeNewOrder(day, force = false) {
    if (this.order && this.order.expiresDay >= day) return;
    if (!force && this.rng() < 0.35) {
      this.order = null;
      return;
    }
    const cropId = rngPick(this.rng, CROP_ORDER);
    const count = rngInt(this.rng, 2, 4);
    const reward = Math.round(count * CROPS[cropId].sellPrice * 1.5) + 5;
    // The deadline leaves time to grow the order from seed, even a
    // slow moonmelon: an order nobody could fill is no order at all.
    this.order = { cropId, count, reward, expiresDay: day + CROPS[cropId].growDays + 2 };
  }

  orderReady() {
    return this.order && this.basket[this.order.cropId] >= this.order.count;
  }

  deliverOrder() {
    if (!this.orderReady()) return 0;
    this.basket[this.order.cropId] -= this.order.count;
    const reward = this.order.reward;
    this.coins += reward;
    this.earned += reward;
    this.ordersDone++;
    this.order = null;
    return reward;
  }

  score(standingValue) {
    return this.coins + this.basketValue() + standingValue;
  }
}

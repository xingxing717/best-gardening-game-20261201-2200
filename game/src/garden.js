// garden.js — the garden itself: twelve soil beds, their moisture, the
// weeds that creep in overnight, the season's weather, and what a night's
// sleep does to every crop. Pure model: no drawing, no DOM.

import { CROPS } from './crops.js';
import { makeRng, rngInt } from './rng.js';

export const BED_COUNT = 12;
export const SEASON_DAYS = 28;
export const DAY_SECONDS = 60; // one working day, before ?fast speeds it up

export const WEATHERS = {
  sun: { id: 'sun', name: 'Sunny', drain: 38 },
  cloud: { id: 'cloud', name: 'Cloudy', drain: 24 },
  rain: { id: 'rain', name: 'Rain', drain: -70 }, // rain soaks every bed
};

export class Garden {
  constructor(seed) {
    this.rng = makeRng(seed);
    this.day = 1;
    this.dayTime = 0; // seconds into the current day
    this.beds = [];
    for (let i = 0; i < BED_COUNT; i++) {
      this.beds.push({ crop: null, progress: 0, moisture: 55, weed: false, dryDays: 0, justGrew: 0 });
    }
    // The whole season's weather is dealt up front, so the calendar on
    // screen is a real plan the player can plant around.
    this.weather = [];
    for (let d = 0; d < SEASON_DAYS; d++) {
      const roll = this.rng();
      this.weather.push(roll < 0.45 ? 'sun' : roll < 0.78 ? 'cloud' : 'rain');
    }
    this.weather[0] = 'sun'; // a kind first morning
    this.lastNight = null; // summary of the most recent rollover
  }

  weatherToday() {
    // After the last dawn the day counter runs one past the season; the
    // calendar's final day is the right weather to keep showing.
    return WEATHERS[this.weather[Math.min(this.day, SEASON_DAYS) - 1]];
  }

  weatherOn(day) {
    return WEATHERS[this.weather[day - 1]];
  }

  plant(bedIndex, cropId) {
    const bed = this.beds[bedIndex];
    if (bed.crop) return false;
    bed.crop = cropId;
    bed.progress = 0;
    bed.dryDays = 0;
    return true;
  }

  water(bedIndex, amount) {
    const bed = this.beds[bedIndex];
    bed.moisture = Math.min(100, bed.moisture + amount);
    return bed.moisture;
  }

  soakAll(amount) {
    for (const bed of this.beds) bed.moisture = Math.min(100, bed.moisture + amount);
  }

  clearWeed(bedIndex) {
    const bed = this.beds[bedIndex];
    if (!bed.weed) return false;
    bed.weed = false;
    return true;
  }

  // Harvest a mature crop; returns the crop id or null.
  harvest(bedIndex) {
    const bed = this.beds[bedIndex];
    if (!bed.crop || bed.progress < 1) return null;
    const id = bed.crop;
    bed.crop = null;
    bed.progress = 0;
    bed.dryDays = 0;
    return id;
  }

  clearDead(bedIndex) {
    const bed = this.beds[bedIndex];
    if (bed.crop !== 'dead') return false;
    bed.crop = null;
    bed.progress = 0;
    bed.dryDays = 0;
    return true;
  }

  // During the day moisture slowly evaporates; a crop's growth bar fills
  // with the day so growth is something you watch, not just sleep through.
  tick(dt) {
    this.dayTime += dt;
    const drainPerSec = this.weatherToday().drain / DAY_SECONDS;
    for (const bed of this.beds) {
      if (this.weatherToday().id === 'rain') {
        bed.moisture = Math.min(100, bed.moisture + 26 * dt / DAY_SECONDS * 10);
      } else {
        bed.moisture = Math.max(0, bed.moisture - drainPerSec * dt * (bed.weed ? 1.35 : 1));
      }
    }
  }

  dayFraction() {
    return Math.min(1, this.dayTime / DAY_SECONDS);
  }

  // Sleep: growth is settled at dawn. A crop grows one day's worth if the
  // soil stayed at or above its thirst; weeds halve it; two bone-dry
  // dawns in a row kill the crop. Rain waters everything for free.
  rollover() {
    const notes = { grew: 0, matured: 0, died: 0, newWeeds: 0, rained: false };
    const w = this.weatherToday();
    if (w.id === 'rain') {
      this.soakAll(70);
      notes.rained = true;
    }
    for (const bed of this.beds) {
      if (!bed.crop || bed.crop === 'dead') continue;
      const crop = CROPS[bed.crop];
      if (bed.moisture >= crop.thirst) {
        bed.dryDays = 0;
        let gain = 1 / crop.growDays;
        if (bed.weed) gain *= 0.5;
        const before = bed.progress;
        bed.progress = Math.min(1, bed.progress + gain);
        if (bed.progress > before) notes.grew++;
        if (before < 1 && bed.progress >= 1) notes.matured++;
        bed.justGrew = 1;
      } else if (bed.moisture < 10) {
        bed.dryDays++;
        if (bed.dryDays >= 2) {
          bed.crop = 'dead';
          bed.progress = 0;
          notes.died++;
        }
      }
      // Overnight evaporation leaves the soil a little drier by morning.
      bed.moisture = Math.max(0, bed.moisture - (w.id === 'rain' ? 0 : 12));
    }
    // Weeds creep into a couple of beds while the gardener sleeps.
    const weedRolls = rngInt(this.rng, 1, 2);
    for (let n = 0; n < weedRolls; n++) {
      const i = rngInt(this.rng, 0, BED_COUNT - 1);
      if (!this.beds[i].weed) {
        this.beds[i].weed = true;
        notes.newWeeds++;
      }
    }
    this.day++;
    this.dayTime = 0;
    this.lastNight = notes;
    return notes;
  }
}

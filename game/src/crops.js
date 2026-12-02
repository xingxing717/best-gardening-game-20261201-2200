// crops.js — the four plantable crops of Sunloom Garden. Each pays off on
// its own schedule: radishes are quick pocket money, moonmelons are the
// season's slow jackpot, and sunpeach tomatoes drink more than the rest.

export const CROPS = {
  radish: {
    id: 'radish',
    name: 'Ruby Radish',
    seedCost: 2,
    growDays: 3,
    sellPrice: 6,
    thirst: 25, // minimum soil moisture at dawn for a day of growth
    leaf: '#3f9e4d',
    fruit: '#d93650',
    blurb: 'Ready in 3 days. Small, fast, reliable.',
  },
  carrot: {
    id: 'carrot',
    name: 'Amber Carrot',
    seedCost: 3,
    growDays: 5,
    sellPrice: 11,
    thirst: 25,
    leaf: '#57b24a',
    fruit: '#ef7d1a',
    blurb: 'Ready in 5 days. The steady earner.',
  },
  tomato: {
    id: 'tomato',
    name: 'Sunpeach Tomato',
    seedCost: 5,
    growDays: 8,
    sellPrice: 20,
    thirst: 40, // thirsty: stalls on merely damp soil
    leaf: '#2e8b3a',
    fruit: '#ff5a3c',
    blurb: 'Ready in 8 days. Thirsty, but pays well.',
  },
  pumpkin: {
    id: 'pumpkin',
    name: 'Moonmelon Pumpkin',
    seedCost: 9,
    growDays: 12,
    sellPrice: 38,
    thirst: 25,
    leaf: '#4da34f',
    fruit: '#f2a007',
    blurb: 'Ready in 12 days. Plant early, cash in late.',
  },
};

export const CROP_ORDER = ['radish', 'carrot', 'tomato', 'pumpkin'];

// Growth stage names by progress: sprout, young, budding, mature.
export function stageOf(progress) {
  if (progress >= 1) return 3;
  if (progress >= 0.62) return 2;
  if (progress >= 0.3) return 1;
  return 0;
}

export const STAGE_NAMES = ['Sprout', 'Young', 'Budding', 'Mature'];

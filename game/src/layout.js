// layout.js — pure geometry for the 1280x800 stage: where the beds, the
// season calendar, the tool shelf and the panels sit. Render and input
// share these numbers so what is drawn is exactly what can be clicked.

export const W = 1280;
export const H = 800;

export const TOP_BAR = { x: 0, y: 0, w: W, h: 64 };

// Season calendar strip: 28 day cells across the top bar.
export const CALENDAR = { x: 300, y: 10, cell: 21, gap: 2, h: 44 };

// The bed field: 4 columns x 3 rows of soil beds on the left.
export const FIELD = { x: 36, y: 96, cols: 4, rows: 3, bedW: 158, bedH: 128, gapX: 18, gapY: 16 };

export function bedRect(i) {
  const col = i % FIELD.cols;
  const row = Math.floor(i / FIELD.cols);
  return {
    x: FIELD.x + col * (FIELD.bedW + FIELD.gapX),
    y: FIELD.y + row * (FIELD.bedH + FIELD.gapY),
    w: FIELD.bedW,
    h: FIELD.bedH,
  };
}

export function bedCenter(i) {
  const r = bedRect(i);
  return { x: r.x + r.w / 2, y: r.y + r.h / 2 };
}

// The well sits below the field; clicking it refills the watering can.
export const WELL = { x: 52, y: 560, w: 120, h: 120 };

// The right-hand panel: tools, seed shelf, basket, order card.
export const PANEL = { x: 756, y: 84, w: 488, h: 632 };

export const TOOL_ROW = { x: PANEL.x + 20, y: PANEL.y + 52, w: 104, h: 64, gap: 10 };
export const TOOLS = ['seed', 'water', 'hoe', 'harvest'];

export function toolRect(t) {
  const i = TOOLS.indexOf(t);
  return { x: TOOL_ROW.x + i * (TOOL_ROW.w + TOOL_ROW.gap), y: TOOL_ROW.y, w: TOOL_ROW.w, h: TOOL_ROW.h };
}

// Seed shelf rows, one per crop, each with a buy button on its right.
export const SEED_SHELF = { x: PANEL.x + 20, y: PANEL.y + 148, rowH: 62, w: PANEL.w - 40 };

export function seedRowRect(i) {
  return { x: SEED_SHELF.x, y: SEED_SHELF.y + i * SEED_SHELF.rowH, w: SEED_SHELF.w, h: SEED_SHELF.rowH - 8 };
}

export function seedBuyRect(i) {
  const r = seedRowRect(i);
  return { x: r.x + r.w - 76, y: r.y + 9, w: 66, h: 36 };
}

// Basket (harvest inventory) and its sell button.
export const BASKET = { x: PANEL.x + 20, y: SEED_SHELF.y + 4 * SEED_SHELF.rowH + 14, w: PANEL.w - 40, h: 86 };

export function basketSellRect() {
  return { x: BASKET.x + BASKET.w - 96, y: BASKET.y + BASKET.h - 44, w: 84, h: 34 };
}

// Market order card under the basket.
export const ORDER_CARD = { x: PANEL.x + 20, y: BASKET.y + BASKET.h + 14, w: PANEL.w - 40, h: 96 };

// End Day button in the top bar, and the season-goal bar under the field.
export const END_DAY = { x: 1152, y: 12, w: 112, h: 40 };
export const GOAL_BAR = { x: 36, y: 736, w: 684, h: 34 };

export function inRect(x, y, r) {
  return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}

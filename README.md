[![competition](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/xingxing717/best-gardening-game-20261201-2200/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/xingxing717/best-gardening-game-20261201-2200/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)

# SUNLOOM GARDEN — one spring, twelve beds

An original gardening game built for [make.fun/bounty/best-gardening-game-20261201-2200](https://make.fun/bounty/best-gardening-game-20261201-2200).

Tend twelve soil beds through a 28-day spring. Plant seeds, keep the soil moist, hoe the weeds that creep in overnight, harvest what ripens, and sell it to the village. Hold **350 coins by the last dawn** and the village awards you the Golden Trowel.

## How to play

- **Tools (IN HAND panel, or keys 1–4):** Seed, Watering Can, Hoe, Harvest gloves. Click a bed and the gardener walks over and works it with the tool in her hand — clicks queue up, so you can line up a morning's chores.
- **Seed shelf:** click a row to hold that seed; **+** buys another seed with coins. Four crops on four schedules: Ruby Radish (3 days, 6c), Amber Carrot (5 days, 11c), Sunpeach Tomato (8 days, 20c, thirsty), Moonmelon Pumpkin (12 days, 38c — plant it early).
- **Water:** the can holds 6 charges; click the **well** to refill. Soil moisture drains by day (faster in sun, slower under cloud; rain soaks every bed for free) and carries into the night. At dawn a crop grows only if its soil stayed wet enough — two bone-dry dawns kill it.
- **Weeds** creep into beds overnight: they halve growth and drink the soil. Hoe them out.
- **Harvest** ripe crops (they glitter) into the basket, then **Sell** the basket, or save it for the **market order** — the village shop pays half as much again for what it asks for.
- **End Day** (or Space) puts the garden to sleep and settles the night's growth. The calendar across the top shows the whole season's weather, dealt in advance: plan thirsty tomatoes around the rainy days.
- Your best season is kept in `localStorage`.

The game is plain static files under `game/` (HTML5 Canvas, ES modules, no libraries, no network). `main.ts` is the hand-in program: it copies `game/` and `screenshots/` to the output directory and writes `dossier.json` with the vendored make.fun library. Try it locally with `node serve.ts`, then open http://localhost:8080. Test hooks: `?shot=<1-4>` stages a showcase scene, `?auto=1&fast=<n>` lets the built-in gardener play a season by herself, `?seed=<n>` picks the season's seed.

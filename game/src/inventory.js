// inventory.js — coins, the seed pouch, the harvest basket and the market.
// Seeds are bought with coins; harvested crops sit in the basket until
// sold at the market stall, where in-season crops pay the bonus price.
import { cropById, harvestValue } from './crops.js';

export function makeInventory() {
  return {
    coins: 40,
    seeds: { radish: 4, lettuce: 3, carrot: 2, tomato: 1, sunflower: 1, pumpkin: 0 },
    harvest: { radish: 0, lettuce: 0, carrot: 0, tomato: 0, sunflower: 0, pumpkin: 0 },
    soldTotal: 0,
    harvestedTotal: 0,
  };
}

export function buySeed(inv, cropId) {
  const crop = cropById(cropId);
  if (inv.coins < crop.seed) return false;
  inv.coins -= crop.seed;
  inv.seeds[cropId] = (inv.seeds[cropId] || 0) + 1;
  return true;
}

export function spendSeed(inv, cropId) {
  if ((inv.seeds[cropId] || 0) <= 0) return false;
  inv.seeds[cropId] -= 1;
  return true;
}

export function addHarvest(inv, cropId) {
  inv.harvest[cropId] = (inv.harvest[cropId] || 0) + 1;
  inv.harvestedTotal += 1;
}

export function harvestCount(inv) {
  return Object.values(inv.harvest).reduce((a, b) => a + b, 0);
}

export function seedCount(inv) {
  return Object.values(inv.seeds).reduce((a, b) => a + b, 0);
}

// Sell the whole basket at once; returns coins earned.
export function sellAll(inv, season) {
  let earned = 0;
  for (const id of Object.keys(inv.harvest)) {
    const n = inv.harvest[id];
    if (n > 0) {
      earned += n * harvestValue(cropById(id), season);
      inv.harvest[id] = 0;
    }
  }
  inv.coins += earned;
  inv.soldTotal += earned;
  return earned;
}

export function basketValue(inv, season) {
  let v = 0;
  for (const id of Object.keys(inv.harvest)) {
    v += inv.harvest[id] * harvestValue(cropById(id), season);
  }
  return v;
}

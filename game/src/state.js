// state.js — the whole game state: new game, tools, day flow and the
// debug shot seeds (?shot=1..4) that stage the game for screenshots.
// The default load is always a fresh playable game.
import { makeGarden, overnightSoil, countReady } from './soil.js';
import { makeInventory, addHarvest, sellAll } from './inventory.js';
import { makeCalendar, advanceDay, endSeason, seasonOfDay } from './calendar.js';
import { cropById, growthStageSimple } from './crops.js';

export const TOOLS = ['hoe', 'seeds', 'can', 'harvest', 'shovel'];
export const TOOL_NAMES = { hoe: 'Hoe · Till', seeds: 'Seeds · Plant', can: 'Watering Can', harvest: 'Harvest', shovel: 'Dig Up' };

export function newGame() {
  const state = {
    plots: makeGarden(),
    inv: makeInventory(),
    cal: makeCalendar(),
    water: 10,
    waterMax: 10,
    tool: 'hoe',
    selectedCrop: 'radish',
    message: 'Welcome to Sprout & Season! Till a bed with the Hoe, then plant seeds.',
    log: [],
    dayGrown: 0,
    seasonNote: '',
  };
  return state;
}

export function seasonNow(state) {
  return seasonOfDay(state.cal.day);
}

export function say(state, text) {
  state.message = text;
  state.log.unshift(text);
  if (state.log.length > 4) state.log.pop();
}

// End the day: crops bank growth, soil dries, water refills, season may turn.
export function nextDay(state) {
  const grown = overnightSoil(state.plots, Object.fromEntries(
    ['radish', 'lettuce', 'carrot', 'tomato', 'sunflower', 'pumpkin'].map((id) => [id, cropById(id)]),
  ));
  state.dayGrown = grown;
  const turned = advanceDay(state.cal);
  state.water = state.waterMax;
  let note = `Day ${state.cal.day} — ${seasonNow(state)}. ${grown} crop${grown === 1 ? '' : 's'} grew overnight.`;
  if (turned) {
    const hit = endSeason(state.cal, state.inv);
    note += hit
      ? ` Season complete! Goal hit — LEVEL UP to ${state.cal.level}, +30 coins!`
      : ` New season: ${seasonNow(state)}. Goal reset to ${state.cal.goalTarget} harvests.`;
  }
  if (countReady(state.plots) > 0) note += ` ${countReady(state.plots)} crop(s) READY to harvest!`;
  say(state, note);
  return note;
}

export function harvestPlot(state, plot) {
  if (!plot.ready || !plot.crop) return false;
  const id = plot.crop;
  addHarvest(state.inv, id);
  state.cal.goalHarvested += 1;
  state.cal.xp += 5;
  plot.crop = null;
  plot.wateredDays = 0;
  plot.ready = false;
  say(state, `Harvested a ${cropById(id).name}! Basket now holds ${state.inv.harvest[id]}. Goal ${state.cal.goalHarvested}/${state.cal.goalTarget}.`);
  return true;
}

export function sellBasket(state) {
  const earned = sellAll(state.inv, seasonNow(state));
  if (earned > 0) say(state, `Sold the harvest basket for ${earned} coins! Coins: ${state.inv.coins}.`);
  else say(state, 'Basket is empty — harvest ripe crops first, then sell.');
  return earned;
}

// ---- screenshot seeds: stage the garden into a chosen visible state ----
function stagePlot(state, row, col, cropId, wateredDays, tilled = true, moisture = 2) {
  const plot = state.plots[row * 5 + col];
  plot.tilled = tilled;
  plot.moisture = moisture;
  if (cropId) {
    plot.crop = cropId;
    plot.wateredDays = wateredDays;
    const crop = cropById(cropId);
    plot.ready = wateredDays >= crop.days;
  }
  return plot;
}

export function seedShot(state, shot) {
  const crops = ['radish', 'lettuce', 'carrot', 'tomato', 'sunflower', 'pumpkin'];
  if (shot === 1) {
    // Planting day: full HUD, beds tilled, first seeds in, can in hand.
    state.cal.day = 1;
    state.tool = 'can';
    state.selectedCrop = 'tomato';
    stagePlot(state, 0, 0, 'radish', 2);
    stagePlot(state, 0, 1, 'radish', 1);
    stagePlot(state, 0, 2, 'lettuce', 1);
    stagePlot(state, 0, 3, null, 0, true, 1);
    stagePlot(state, 0, 4, null, 0, true, 0);
    stagePlot(state, 1, 0, 'carrot', 2);
    stagePlot(state, 1, 1, 'carrot', 1);
    stagePlot(state, 1, 2, null, 0, true, 1);
    stagePlot(state, 1, 3, null, 0, false, 0);
    stagePlot(state, 1, 4, null, 0, false, 0);
    state.inv.seeds = { radish: 6, lettuce: 4, carrot: 3, tomato: 2, sunflower: 1, pumpkin: 1 };
    say(state, 'Day 1 · Spring — beds tilled, seeds in! Water every crop so it grows tonight.');
  } else if (shot === 2) {
    // Mid-growth: every stage visible, watering can in hand, can half full.
    state.cal.day = 5;
    state.tool = 'can';
    state.selectedCrop = 'carrot';
    state.water = 6;
    const rows = [
      ['radish', 'lettuce', 'carrot', 'tomato', 'sunflower'],
      ['lettuce', 'carrot', 'tomato', 'sunflower', 'pumpkin'],
      ['radish', 'radish', 'lettuce', 'carrot', 'tomato'],
      ['carrot', 'tomato', 'sunflower', 'pumpkin', 'radish'],
    ];
    const ages = [2, 1, 3, 2, 4, 0, 2, 4, 3, 5, 1, 2, 1, 3, 4, 2, 3, 5, 6, 1];
    rows.forEach((row, r) => row.forEach((id, c) => stagePlot(state, r, c, id, ages[r * 5 + c], true, (r + c) % 2 === 0 ? 2 : 1)));
    state.inv.seeds = { radish: 3, lettuce: 2, carrot: 2, tomato: 1, sunflower: 1, pumpkin: 0 };
    state.inv.harvest = { radish: 2, lettuce: 1, carrot: 0, tomato: 0, sunflower: 0, pumpkin: 0 };
    state.inv.coins = 58;
    state.cal.goalHarvested = 3;
    say(state, 'Day 5 · Spring — crops at every stage! Water the dry beds, then End Day to grow them.');
  } else if (shot === 3) {
    // Harvest day: ripe crops everywhere, full basket, goal nearly hit.
    state.cal.day = 8;
    state.tool = 'harvest';
    state.selectedCrop = 'pumpkin';
    state.inv.coins = 86;
    state.inv.seeds = { radish: 2, lettuce: 2, carrot: 1, tomato: 2, sunflower: 1, pumpkin: 1 };
    state.inv.harvest = { radish: 4, lettuce: 3, carrot: 2, tomato: 1, sunflower: 0, pumpkin: 0 };
    state.cal.goalHarvested = 10;
    const ripe = [['radish', 'lettuce', 'carrot', 'tomato', 'sunflower'], ['radish', 'lettuce', 'carrot', 'tomato', 'pumpkin'], ['radish', 'lettuce', 'carrot', 'tomato', 'sunflower'], ['radish', 'carrot', 'tomato', 'sunflower', 'pumpkin']];
    ripe.forEach((row, r) => row.forEach((id, c) => {
      const crop = cropById(id);
      stagePlot(state, r, c, id, crop.days, true, 1);
    }));
    say(state, 'Day 8 · Summer — HARVEST TIME! Ripe crops glow gold. Click them, then SELL the basket!');
  } else if (shot === 4) {
    // Late season: autumn, big pumpkins, calendar advanced, goal hit.
    state.cal.day = 18;
    state.tool = 'can';
    state.selectedCrop = 'pumpkin';
    state.inv.coins = 142;
    state.inv.seeds = { radish: 1, lettuce: 1, carrot: 2, tomato: 0, sunflower: 1, pumpkin: 2 };
    state.inv.harvest = { radish: 5, lettuce: 2, carrot: 4, tomato: 3, sunflower: 2, pumpkin: 1 };
    state.cal.goalHarvested = 12;
    state.cal.level = 2;
    state.water = 9;
    const rows = [['pumpkin', 'pumpkin', 'carrot', 'carrot', 'radish'], ['pumpkin', 'sunflower', 'tomato', 'carrot', 'lettuce'], ['carrot', 'pumpkin', 'sunflower', 'tomato', 'radish'], ['lettuce', 'carrot', 'pumpkin', 'pumpkin', 'sunflower']];
    const ages = [7, 6, 3, 2, 1, 5, 4, 3, 2, 1, 3, 7, 5, 4, 2, 1, 2, 6, 5, 3];
    rows.forEach((row, r) => row.forEach((id, c) => stagePlot(state, r, c, id, ages[r * 5 + c], true, (r + c) % 3 === 0 ? 1 : 2)));
    say(state, 'Day 18 · Autumn — Level 2! Pumpkins love Autumn (+50%). Goal 12/12 HIT — sell & plant for Winter!');
  }
  return state;
}

export function stageOf(plot) {
  if (!plot.crop) return -1;
  return growthStageSimple(cropById(plot.crop), plot.wateredDays);
}

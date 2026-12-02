// input.js — mouse and keyboard for Sprout & Season.
// Click a tool, a seed row, the SELL button, the well, a garden plot or
// END DAY; keys 1-5 pick tools, B buys a seed, S sells, N ends the day.
import { LAYOUT } from './render.js';
import { tillPlot, plantPlot, waterPlot, digPlot } from './soil.js';
import { buySeed, spendSeed } from './inventory.js';
import { cropById } from './crops.js';
import { nextDay, harvestPlot, sellBasket, say, seasonNow } from './state.js';

function inside(mx, my, r) {
  return mx >= r.x && mx <= r.x + r.w && my >= r.y && my <= r.y + r.h;
}

export function handleClick(state, mx, my) {
  for (const t of LAYOUT.tools) {
    if (inside(mx, my, t)) {
      state.tool = t.tool;
      say(state, `Tool: ${t.tool === 'can' ? 'Watering Can — click a plot to water it!' : t.tool === 'seeds' ? 'Seeds — pick a crop below, then click a tilled plot.' : t.tool === 'hoe' ? 'Hoe — click grass to till a bed.' : t.tool === 'harvest' ? 'Harvest — click a READY crop to pick it.' : 'Shovel — dig up a crop to clear the plot.'}`);
      return;
    }
  }
  for (const s of LAYOUT.seeds) {
    if (inside(mx, my, s)) {
      state.selectedCrop = s.crop;
      state.tool = 'seeds';
      say(state, `${cropById(s.crop).name} selected — ${cropById(s.crop).desc}. ${cropById(s.crop).days} days to grow, sells for ${cropById(s.crop).sell} coins${cropById(s.crop).season === seasonNow(state) ? ' (+50% this season!)' : ''}. Click a tilled plot to plant.`);
      return;
    }
  }
  if (inside(mx, my, LAYOUT.sell)) { sellBasket(state); return; }
  if (inside(mx, my, LAYOUT.nextDay)) { nextDay(state); return; }
  if (inside(mx, my, LAYOUT.refill)) {
    state.water = state.waterMax;
    say(state, 'Watering can refilled at the well! 💧');
    return;
  }
  for (const p of LAYOUT.plots) {
    if (inside(mx, my, p)) {
      applyTool(state, p.row, p.col);
      return;
    }
  }
}

export function applyTool(state, row, col) {
  const plot = state.plots[row * 5 + col];
  if (state.tool === 'hoe') {
    if (tillPlot(plot)) say(state, `Tilled Bed ${'ABCD'[row]} plot ${col + 1} — ready for seeds!`);
    else say(state, plot.crop ? 'That plot already has a crop.' : 'Already tilled — plant a seed there.');
  } else if (state.tool === 'seeds') {
    if (!plot.tilled) { say(state, 'Till the grass first with the Hoe!'); return; }
    if (plot.crop) { say(state, 'Something already grows here.'); return; }
    if (!spendSeed(state.inv, state.selectedCrop)) {
      say(state, `No ${cropById(state.selectedCrop).name} seeds left — press B to buy one for ${cropById(state.selectedCrop).seed} coins.`);
      return;
    }
    plantPlot(plot, state.selectedCrop);
    say(state, `Planted ${cropById(state.selectedCrop).name}! Water it so it grows tonight.`);
  } else if (state.tool === 'can') {
    if (state.water <= 0) { say(state, 'Can is empty! Click ⛲ Refill or End Day to refill.'); return; }
    if (waterPlot(plot, state)) say(state, `Watered Bed ${'ABCD'[row]} plot ${col + 1} 💧 — it will grow tonight. Water left: ${state.water}.`);
    else say(state, !plot.tilled ? 'Till the soil first.' : 'Already soaking wet!');
  } else if (state.tool === 'harvest') {
    if (!harvestPlot(state, plot)) say(state, plot.crop ? 'Not ripe yet — water it and End Day to grow it.' : 'Nothing to harvest here.');
  } else if (state.tool === 'shovel') {
    if (digPlot(plot)) say(state, 'Dug up the plot — soil stays tilled.');
    else say(state, 'Nothing to dig up here.');
  }
}

export function handleKey(state, key) {
  const k = key.toLowerCase();
  const tools = ['hoe', 'seeds', 'can', 'harvest', 'shovel'];
  if (k >= '1' && k <= '5') {
    state.tool = tools[Number(k) - 1];
    say(state, `Tool: ${state.tool}.`);
  } else if (k === 'b') {
    if (buySeed(state.inv, state.selectedCrop)) say(state, `Bought 1 ${cropById(state.selectedCrop).name} seed for ${cropById(state.selectedCrop).seed} coins. Pouch: ${state.inv.seeds[state.selectedCrop]}.`);
    else say(state, `Not enough coins for a ${cropById(state.selectedCrop).name} seed (${cropById(state.selectedCrop).seed} coins). Sell your harvest first!`);
  } else if (k === 's') sellBasket(state);
  else if (k === 'n') nextDay(state);
  else if (k === 'r') { state.water = state.waterMax; say(state, 'Watering can refilled at the well! 💧'); }
}

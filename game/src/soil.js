// soil.js — the garden beds: plots, tilling, moisture and watering.
// Water and soil carry between days: a watered plot stays moist, a dry
// plot stalls its crop, and tilled soil remembers it was worked.
export const BED_ROWS = 4;
export const BED_COLS = 5;

export function makePlot(row, col) {
  return {
    row, col,
    tilled: false,
    moisture: 0, // 0 dry, 1 damp, 2 wet
    crop: null, // crop id
    wateredDays: 0, // watered days banked toward ripening
    ready: false,
  };
}

export function makeGarden() {
  const plots = [];
  for (let r = 0; r < BED_ROWS; r++) {
    for (let c = 0; c < BED_COLS; c++) plots.push(makePlot(r, c));
  }
  return plots;
}

export function tillPlot(plot) {
  if (plot.tilled || plot.crop) return false;
  plot.tilled = true;
  plot.moisture = 1;
  return true;
}

export function plantPlot(plot, cropId) {
  if (!plot.tilled || plot.crop) return false;
  plot.crop = cropId;
  plot.wateredDays = 0;
  plot.ready = false;
  return true;
}

export function waterPlot(plot, state) {
  if (!plot.tilled || state.water <= 0) return false;
  if (plot.moisture >= 2 && plot.crop) return false;
  state.water -= 1;
  plot.moisture = 2;
  return true;
}

export function digPlot(plot) {
  if (!plot.crop) return false;
  plot.crop = null;
  plot.wateredDays = 0;
  plot.ready = false;
  plot.tilled = true;
  return true;
}

// Overnight: watered crops bank a growth day, moisture dries one step.
export function overnightSoil(plots, cropsById, stageOf) {
  let grown = 0;
  for (const p of plots) {
    if (p.crop && p.moisture >= 1) {
      p.wateredDays += 1;
      grown++;
      const crop = cropsById[p.crop];
      if (p.wateredDays >= crop.days) p.ready = true;
    }
    p.moisture = Math.max(0, p.moisture - 1);
  }
  return grown;
}

export function countReady(plots) {
  return plots.filter((p) => p.ready).length;
}

export function countPlanted(plots) {
  return plots.filter((p) => p.crop).length;
}

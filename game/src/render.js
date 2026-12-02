// render.js — every pixel of Sprout & Season: the dense HUD, the tool and
// seed sidebar, the four garden beds, the season calendar strip and the
// watering can that follows the mouse. Canvas is fixed at 1280x800 so
// screenshots always show the whole game at once.
import { CROPS, cropById, STAGE_NAMES, harvestValue, seasonBonus } from './crops.js';
import { BED_ROWS, BED_COLS } from './soil.js';
import { seasonOfDay, dayInSeason, SEASONS, DAYS_PER_SEASON, goalProgress } from './calendar.js';
import { seedCount, harvestCount, basketValue } from './inventory.js';
import { TOOLS, TOOL_NAMES, seasonNow, stageOf } from './state.js';

export const W = 1280;
export const H = 800;

// Hit rectangles the input layer uses (same numbers as the drawing).
export const LAYOUT = {
  tools: [],
  seeds: [],
  sell: { x: 16, y: 648, w: 216, h: 36 },
  nextDay: { x: 1060, y: 716, w: 200, h: 64 },
  refill: { x: 560, y: 24, w: 110, h: 44 },
  plots: [],
};

const SEASON_COLORS = { Spring: '#7bc96f', Summer: '#f5b301', Autumn: '#e87722', Winter: '#7fb3d5' };

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, s, x, y, size, color, weight = 'bold', align = 'left') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px Verdana, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(s, x, y);
}

export function drawPlant(ctx, crop, stage, cx, baseY, scale) {
  const s = scale;
  ctx.save();
  ctx.translate(cx, baseY);
  if (stage === 0) {
    ctx.fillStyle = '#8a6d3b';
    for (const dx of [-14, 0, 14]) {
      ctx.beginPath(); ctx.arc(dx * s, -6 * s, 4.5 * s, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
    return;
  }
  // stem
  ctx.strokeStyle = crop.leaf;
  ctx.lineWidth = 4 * s;
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -26 * s - stage * 6 * s); ctx.stroke();
  // leaves
  const leafLen = (10 + stage * 4) * s;
  ctx.fillStyle = crop.leaf;
  for (const dir of [-1, 1]) {
    ctx.beginPath();
    ctx.ellipse(dir * leafLen * 0.55, -14 * s - stage * 4 * s, leafLen * 0.6, 6 * s, dir * 0.5, 0, Math.PI * 2);
    ctx.fill();
  }
  if (stage >= 2) {
    ctx.fillStyle = crop.leaf;
    for (const dir of [-1, 1]) {
      ctx.beginPath();
      ctx.ellipse(dir * leafLen * 0.4, -26 * s - stage * 3 * s, leafLen * 0.55, 5.5 * s, -dir * 0.6, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  if (stage === 3) {
    ctx.fillStyle = '#fff';
    for (const dx of [-12, 12]) {
      ctx.beginPath(); ctx.arc(dx * s, -34 * s, 4 * s, 0, Math.PI * 2); ctx.fill();
    }
  }
  if (stage === 4) {
    // fruit / vegetable, big and unmistakable
    ctx.fillStyle = crop.fruit;
    if (crop.id === 'sunflower') {
      ctx.beginPath(); ctx.arc(0, -44 * s, 15 * s, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#6b4423';
      ctx.beginPath(); ctx.arc(0, -44 * s, 8 * s, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffd60a';
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        ctx.beginPath(); ctx.arc(Math.cos(a) * 15 * s, -44 * s + Math.sin(a) * 15 * s, 4 * s, 0, Math.PI * 2); ctx.fill();
      }
    } else if (crop.id === 'pumpkin') {
      ctx.beginPath(); ctx.ellipse(0, -22 * s, 22 * s, 16 * s, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#c85a10'; ctx.lineWidth = 2 * s;
      ctx.beginPath(); ctx.moveTo(0, -36 * s); ctx.lineTo(0, -8 * s); ctx.stroke();
    } else if (crop.id === 'carrot') {
      ctx.beginPath(); ctx.moveTo(0, -8 * s); ctx.lineTo(-9 * s, -30 * s); ctx.lineTo(9 * s, -30 * s); ctx.closePath(); ctx.fill();
    } else {
      for (const [dx, dy, r] of [[-10, -34, 8], [10, -40, 8], [0, -28, 7]]) {
        ctx.beginPath(); ctx.arc(dx * s, dy * s, r * s, 0, Math.PI * 2); ctx.fill();
      }
    }
    // gold sparkle: ripe!
    ctx.fillStyle = '#ffd60a';
    ctx.font = `bold ${16 * s}px Verdana`;
    ctx.textAlign = 'center';
    ctx.fillText('✦', 24 * s, -46 * s);
    ctx.fillText('✦', -26 * s, -40 * s);
  }
  ctx.restore();
}

function drawWateringCan(ctx, x, y, scale, tilt = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#3a7bd5';
  roundRect(ctx, -16, -14, 34, 26, 6); ctx.fill();
  ctx.fillStyle = '#2f6bc0';
  ctx.fillRect(-16, -14, 34, 6);
  ctx.strokeStyle = '#2f6bc0'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(18, -8); ctx.lineTo(34, -20); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(34, -20); ctx.lineTo(42, -14); ctx.stroke();
  ctx.fillStyle = '#7fb3d5';
  for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(44 + i * 2, -8 + i * 6, 2, 0, Math.PI * 2); ctx.fill(); }
  ctx.strokeStyle = '#2f6bc0'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(-20, 0, 10, Math.PI * 0.5, Math.PI * 1.5); ctx.stroke();
  ctx.restore();
}

export function render(ctx, state, mouse) {
  const season = seasonNow(state);
  const cal = state.cal;
  const inv = state.inv;

  // --- sky / grass background ---
  const sky = ctx.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, '#bfe8ff');
  sky.addColorStop(0.14, '#dff3d8');
  sky.addColorStop(1, '#8fce6e');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);

  // ============ TOP HUD (dense) ============
  ctx.fillStyle = '#1d4d2b';
  ctx.fillRect(0, 0, W, 96);
  ctx.fillStyle = '#2c6b3f';
  ctx.fillRect(0, 92, W, 4);
  text(ctx, '🌻 SPROUT & SEASON', 16, 26, 26, '#ffe9a8');
  text(ctx, 'a tiny garden, four seasons', 16, 54, 12, '#bfe3c0', 'normal');
  text(ctx, `🪙 ${inv.coins} coins`, 330, 30, 22, '#ffd60a');
  text(ctx, `LEVEL ${cal.level}  ·  XP ${cal.xp}`, 330, 58, 14, '#e8f5e9');
  text(ctx, `💧 WATER ${state.water}/${state.waterMax}`, 560, 30, 16, '#9fd8ff');
  // water tank bar
  ctx.fillStyle = '#12351f';
  roundRect(ctx, 560, 42, 110, 12, 6); ctx.fill();
  ctx.fillStyle = '#38a1e0';
  roundRect(ctx, 560, 42, 110 * (state.water / state.waterMax), 12, 6); ctx.fill();
  text(ctx, '⛲ Refill', 684, 30, 12, '#9fd8ff');
  // goal bar
  text(ctx, `🎯 SEASON GOAL  ${cal.goalHarvested}/${cal.goalTarget} harvested`, 800, 26, 15, '#ffe9a8');
  ctx.fillStyle = '#12351f';
  roundRect(ctx, 800, 40, 220, 14, 7); ctx.fill();
  ctx.fillStyle = goalProgress(cal) >= 1 ? '#ffd60a' : '#7bc96f';
  roundRect(ctx, 800, 40, 220 * goalProgress(cal), 14, 7); ctx.fill();
  text(ctx, goalProgress(cal) >= 1 ? '★ HIT!' : `${Math.round(goalProgress(cal) * 100)}%`, 1072, 47, 13, '#fff', 'bold', 'right');
  // day + season
  ctx.fillStyle = SEASON_COLORS[season];
  roundRect(ctx, 1080, 12, 184, 68, 10); ctx.fill();
  text(ctx, `DAY ${cal.day}`, 1172, 32, 24, '#fff', 'bold', 'center');
  text(ctx, `${season} · day ${dayInSeason(cal.day)} of ${DAYS_PER_SEASON}`, 1172, 60, 13, '#fff', 'bold', 'center');

  // ============ LEFT SIDEBAR ============
  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  roundRect(ctx, 8, 104, 240, 588, 12); ctx.fill();
  text(ctx, '🧰 TOOLS  (1-5)', 20, 126, 15, '#1d4d2b');
  LAYOUT.tools = [];
  TOOLS.forEach((t, i) => {
    const y = 140 + i * 44;
    const sel = state.tool === t;
    ctx.fillStyle = sel ? '#ffd60a' : '#e8f5e9';
    roundRect(ctx, 16, y, 224, 38, 8); ctx.fill();
    if (sel) { ctx.strokeStyle = '#1d4d2b'; ctx.lineWidth = 2; roundRect(ctx, 16, y, 224, 38, 8); ctx.stroke(); }
    const icon = { hoe: '⛏️', seeds: '🌱', can: '🚿', harvest: '🧺', shovel: '🪓' }[t];
    text(ctx, `${icon} ${TOOL_NAMES[t]}${sel ? '  ◀ IN HAND' : ''}`, 26, y + 19, 14, '#1d4d2b');
    LAYOUT.tools.push({ tool: t, x: 16, y, w: 224, h: 38 });
  });
  text(ctx, '🌱 SEED POUCH — click to pick,', 20, 366, 13, '#1d4d2b');
  text(ctx, 'B to buy 1 seed (costs coins)', 20, 384, 12, '#5a7d5a', 'normal');
  LAYOUT.seeds = [];
  CROPS.forEach((c, i) => {
    const y = 394 + i * 32;
    const sel = state.selectedCrop === c.id;
    ctx.fillStyle = sel ? '#fff3c4' : '#f4faf4';
    roundRect(ctx, 16, y, 224, 28, 7); ctx.fill();
    if (sel) { ctx.strokeStyle = '#e87722'; ctx.lineWidth = 2; roundRect(ctx, 16, y, 224, 28, 7); ctx.stroke(); }
    const bonus = seasonBonus(c, season) > 1 ? ' ★' : '';
    text(ctx, `${c.emoji} ${c.name}${bonus} ×${inv.seeds[c.id] || 0} · ${c.seed}c`, 24, y + 14, 13, '#1d4d2b');
    text(ctx, `${c.days}d → ${harvestValue(c, season)}c`, 232, y + 14, 12, '#7a5a1d', 'normal', 'right');
    LAYOUT.seeds.push({ crop: c.id, x: 16, y, w: 224, h: 28 });
  });
  // harvest basket
  text(ctx, `🧺 HARVEST BASKET  (${harvestCount(inv)})`, 20, 600, 14, '#1d4d2b');
  const parts = CROPS.filter((c) => inv.harvest[c.id] > 0).map((c) => `${c.emoji}×${inv.harvest[c.id]}`);
  text(ctx, parts.length ? parts.join('  ') : 'empty — harvest ripe crops!', 20, 620, 12, '#5a7d5a', 'normal');
  text(ctx, `Basket value: ${basketValue(inv, season)} coins`, 20, 638, 12, '#7a5a1d');
  ctx.fillStyle = '#e87722';
  roundRect(ctx, LAYOUT.sell.x, LAYOUT.sell.y, LAYOUT.sell.w, LAYOUT.sell.h, 8); ctx.fill();
  text(ctx, '💰 SELL ALL  (S)', 124, LAYOUT.sell.y + 18, 16, '#fff', 'bold', 'center');

  // ============ GARDEN BEDS ============
  text(ctx, '🌿 THE GARDEN — click a plot with the tool in hand', 268, 122, 16, '#1d4d2b');
  text(ctx, `Season bonus: ${season} crops pay +50%  ·  watered crops grow overnight`, 268, 144, 12, '#2c6b3f', 'normal');
  LAYOUT.plots = [];
  const bedW = 1000, bedH = 118;
  const plotW = 182, plotH = 88;
  for (let r = 0; r < BED_ROWS; r++) {
    const bedY = 156 + r * 128;
    ctx.fillStyle = '#6b4423';
    roundRect(ctx, 260, bedY, bedW, bedH, 10); ctx.fill();
    ctx.fillStyle = '#8a5a30';
    roundRect(ctx, 266, bedY + 6, bedW - 12, bedH - 12, 8); ctx.fill();
    text(ctx, `BED ${'ABCD'[r]}`, 272, bedY + 14, 11, '#f5deb3', 'bold');
    for (let c = 0; c < BED_COLS; c++) {
      const x = 276 + c * 194;
      const y = bedY + 24;
      const plot = state.plots[r * BED_COLS + c];
      LAYOUT.plots.push({ row: r, col: c, x, y, w: plotW, h: plotH });
      // soil
      ctx.fillStyle = !plot.tilled ? '#7a9a5a' : plot.moisture === 2 ? '#4a2f1d' : plot.moisture === 1 ? '#6b4423' : '#8a6d4a';
      roundRect(ctx, x, y, plotW, plotH, 8); ctx.fill();
      ctx.strokeStyle = 'rgba(0,0,0,0.15)'; ctx.lineWidth = 2;
      roundRect(ctx, x, y, plotW, plotH, 8); ctx.stroke();
      if (!plot.tilled) {
        text(ctx, '🌿 grass — hoe to till', x + plotW / 2, y + plotH / 2, 12, '#e8f5e9', 'normal', 'center');
      } else if (!plot.crop) {
        text(ctx, 'tilled soil — plant a seed', x + plotW / 2, y + plotH / 2, 12, '#f5deb3', 'normal', 'center');
        if (plot.moisture === 2) text(ctx, '💧 wet', x + plotW / 2, y + plotH - 16, 11, '#9fd8ff', 'normal', 'center');
      } else {
        const crop = cropById(plot.crop);
        const stage = stageOf(plot);
        if (plot.ready) {
          ctx.fillStyle = 'rgba(255,214,10,0.35)';
          roundRect(ctx, x, y, plotW, plotH, 8); ctx.fill();
        }
        drawPlant(ctx, crop, stage, x + plotW / 2, y + plotH - 14, 1.0);
        text(ctx, `${crop.name} · ${STAGE_NAMES[stage]}`, x + plotW / 2, y + 14, 11, plot.ready ? '#7a4d00' : '#fff', 'bold', 'center');
        if (plot.ready) {
          ctx.fillStyle = '#ffd60a';
          roundRect(ctx, x + 52, y + 24, 78, 20, 10); ctx.fill();
          text(ctx, '★ READY ★', x + plotW / 2, y + 34, 11, '#7a4d00', 'bold', 'center');
        } else if (plot.moisture === 0) {
          text(ctx, '💧 dry — water me!', x + plotW / 2, y + plotH - 4, 10, '#ffe9a8', 'normal', 'center');
        }
      }
    }
  }

  // ============ BOTTOM BAR: calendar + message + next day ============
  ctx.fillStyle = '#1d4d2b';
  ctx.fillRect(0, 692, W, 108);
  text(ctx, `📅 ${season.toUpperCase()} CALENDAR — 28-day year (7 days a season)`, 16, 712, 13, '#ffe9a8');
  const calX = 16, calY = 724, cell = 26;
  for (let d = 0; d < 28; d++) {
    const x = calX + d * 29;
    const sIdx = Math.floor(d / DAYS_PER_SEASON);
    const isToday = d === ((cal.day - 1) % 28);
    const isPast = d < ((cal.day - 1) % 28);
    ctx.fillStyle = isToday ? '#ffd60a' : isPast ? SEASON_COLORS[SEASONS[sIdx]] : '#2c6b3f';
    roundRect(ctx, x, calY, cell, cell, 5); ctx.fill();
    text(ctx, String(d + 1), x + cell / 2, calY + 13, 11, isToday ? '#1d4d2b' : '#fff', 'bold', 'center');
  }
  text(ctx, 'Spring            Summer           Autumn          Winter', 16, 762, 11, '#bfe3c0', 'normal');
  text(ctx, state.message, 16, 786, 13, '#fff', 'normal');
  // next day button
  ctx.fillStyle = '#ffd60a';
  roundRect(ctx, LAYOUT.nextDay.x, LAYOUT.nextDay.y, LAYOUT.nextDay.w, LAYOUT.nextDay.h, 10); ctx.fill();
  ctx.strokeStyle = '#1d4d2b'; ctx.lineWidth = 2;
  roundRect(ctx, LAYOUT.nextDay.x, LAYOUT.nextDay.y, LAYOUT.nextDay.w, LAYOUT.nextDay.h, 10); ctx.stroke();
  text(ctx, '🌙 END DAY  (N)', 1160, LAYOUT.nextDay.y + 24, 18, '#1d4d2b', 'bold', 'center');
  text(ctx, 'grow · dry soil · refill water', 1160, LAYOUT.nextDay.y + 48, 11, '#1d4d2b', 'normal', 'center');

  // watering can follows the mouse when it is the tool in hand
  if (state.tool === 'can' && mouse) {
    drawWateringCan(ctx, mouse.x + 18, mouse.y - 8, 1.1, -0.25);
    text(ctx, '🚿 watering can in hand', mouse.x + 30, mouse.y + 26, 12, '#1d4d2b', 'bold');
  } else if (mouse) {
    ctx.fillStyle = 'rgba(29,77,43,0.85)';
    ctx.beginPath(); ctx.arc(mouse.x, mouse.y, 10, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(mouse.x, mouse.y, 4, 0, Math.PI * 2); ctx.fill();
  }
}

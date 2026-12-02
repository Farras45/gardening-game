// crops.js — the six crops of Sprout & Season: cost, grow time, value,
// favourite season and how each one looks at every growth stage.
export const CROPS = [
  { id: 'radish',    name: 'Radish',    emoji: '🌱', seed: 3,  sell: 8,  days: 2, season: 'Spring', color: '#e5484d', leaf: '#3f9e4d', fruit: '#ff5a6e', desc: 'Fast & cheap' },
  { id: 'lettuce',   name: 'Lettuce',   emoji: '🥬', seed: 5,  sell: 14, days: 3, season: 'Spring', color: '#7bc96f', leaf: '#57a84f', fruit: '#a8e063', desc: 'Leafy starter' },
  { id: 'carrot',    name: 'Carrot',    emoji: '🥕', seed: 6,  sell: 18, days: 4, season: 'Autumn', color: '#f08c1e', leaf: '#4c9a3f', fruit: '#ff8c2e', desc: 'Steady earner' },
  { id: 'tomato',    name: 'Tomato',    emoji: '🍅', seed: 10, sell: 32, days: 5, season: 'Summer', color: '#d9382b', leaf: '#3e8e41', fruit: '#ff3b30', desc: 'Summer star' },
  { id: 'sunflower', name: 'Sunflower', emoji: '🌻', seed: 12, sell: 40, days: 6, season: 'Summer', color: '#f5b301', leaf: '#4c9a3f', fruit: '#ffd60a', desc: 'Tall & golden' },
  { id: 'pumpkin',   name: 'Pumpkin',   emoji: '🎃', seed: 15, sell: 55, days: 7, season: 'Autumn', color: '#e87722', leaf: '#3f7d33', fruit: '#ff7b1c', desc: 'Slow & rich' },
];

export function cropById(id) {
  return CROPS.find((c) => c.id === id) || CROPS[0];
}

// Growth stages: 0 seed, 1 sprout, 2 young, 3 growing, 4 ripe/ready.
// A crop needs `days` watered days to reach stage 4.
export function growthStageSimple(crop, wateredDays) {
  const p = Math.min(1, wateredDays / crop.days);
  if (p >= 1) return 4;
  if (p >= 0.75) return 3;
  if (p >= 0.45) return 2;
  if (p > 0) return 1;
  return 0;
}

export const STAGE_NAMES = ['Seed', 'Sprout', 'Young', 'Growing', 'READY'];

// In-season crops pay a bonus: the real choice is what to plant now
// versus what the current season rewards.
export function seasonBonus(crop, season) {
  return crop.season === season ? 1.5 : 1;
}

export function harvestValue(crop, season) {
  return Math.round(crop.sell * seasonBonus(crop, season));
}

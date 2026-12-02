# Sprout & Season — build notes

Original 2D canvas gardening game, no libraries, no network, static files.

## The loop
Hoe tills grass → Seeds plant (seed pouch, buy more with B) → Watering Can
waters (tank of 10, refill at the well or by ending the day) → End Day banks
a growth day for every watered crop and dries the soil one step → ripe crops
glow gold with a READY tag → Harvest fills the basket → SELL ALL converts
it to coins. The season goal (12 harvests, then +4 each season) levels the
gardener up with a +30 coin bonus.

## Depth
- 6 crops: Radish 2d/8c, Lettuce 3d/14c, Carrot 4d/18c, Tomato 5d/32c,
  Sunflower 6d/40c, Pumpkin 7d/55c — fast-cheap vs slow-valuable.
- Seasons: 7 days each, 28-day year on the calendar strip. A crop in its
  favourite season pays +50% (Radish/Lettuce Spring, Tomato/Sunflower
  Summer, Carrot/Pumpkin Autumn).
- Water and soil carry between days: moisture 2 (wet) → 1 (damp) → 0 (dry);
  only watered crops grow overnight.

## Files (one job each)
- `game/src/crops.js` — crop definitions, growth stages, season bonus
- `game/src/soil.js` — beds, tilling, moisture, overnight growth
- `game/src/inventory.js` — coins, seed pouch, harvest basket, selling
- `game/src/calendar.js` — days, seasons, harvest goal, level-ups
- `game/src/state.js` — game state, day flow, `?shot=` screenshot seeds
- `game/src/render.js` — all canvas drawing (HUD, beds, plants, calendar)
- `game/src/input.js` — mouse + keyboard
- `game/src/main.js` — bootstrap and game loop

## Screenshots
`?shot=1` planting day, `?shot=2` mid-growth, `?shot=3` harvest day,
`?shot=4` late Autumn. Default load is a fresh playable game.

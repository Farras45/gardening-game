// calendar.js — days, seasons and the season harvest goal.
// One season lasts 7 days; the year cycles Spring -> Summer -> Autumn
// -> Winter. The goal is a harvest target for the season: hit it and
// the gardener levels up with a coin bonus.
export const SEASONS = ['Spring', 'Summer', 'Autumn', 'Winter'];
export const DAYS_PER_SEASON = 7;
export const SEASON_DAYS = 28; // full year shown on the calendar strip

export function seasonOfDay(day) {
  return SEASONS[Math.floor(((day - 1) % SEASON_DAYS) / DAYS_PER_SEASON)];
}

export function dayInSeason(day) {
  return ((day - 1) % DAYS_PER_SEASON) + 1;
}

export function seasonDayIndex(day) {
  return ((day - 1) % DAYS_PER_SEASON);
}

export function makeCalendar() {
  return {
    day: 1,
    level: 1,
    xp: 0,
    goalTarget: 12, // crops to harvest this season
    goalHarvested: 0,
    seasonsDone: 0,
  };
}

export function goalProgress(cal) {
  return Math.min(1, cal.goalHarvested / cal.goalTarget);
}

export function goalReached(cal) {
  return cal.goalHarvested >= cal.goalTarget;
}

// Called when a season ends: level up, bonus coins, harder next target.
export function endSeason(cal, state) {
  const hit = goalReached(cal);
  if (hit) {
    cal.level += 1;
    cal.xp += 50;
    state.coins += 30;
  }
  cal.seasonsDone += 1;
  cal.goalTarget = 12 + cal.seasonsDone * 4;
  cal.goalHarvested = 0;
  return hit;
}

export function advanceDay(cal) {
  cal.day += 1;
  const newSeason = seasonOfDay(cal.day) !== seasonOfDay(cal.day - 1);
  return newSeason;
}

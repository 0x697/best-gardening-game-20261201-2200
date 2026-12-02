// seasons.js — vault cycles: four seasons of seven days each, a 28-day calendar,
// and the weather that waters your beds for free.
export const SEASONS = ['spring', 'summer', 'autumn', 'winter'];
export const SEASON_DAYS = 7;
export const CYCLE_DAYS = SEASONS.length * SEASON_DAYS; // 28

export const SEASON_INFO = {
  spring: { label: 'Spring', color: '#bfe3a1', emoji: '🌱' },
  summer: { label: 'Summer', color: '#ffe08a', emoji: '☀️' },
  autumn: { label: 'Autumn', color: '#f2b06a', emoji: '🍂' },
  winter: { label: 'Winter', color: '#bcd8f0', emoji: '❄️' },
};

/** Day 1 is Spring 1. Returns { season, dayInSeason, dayInCycle }. */
export function seasonForDay(day) {
  const inCycle = ((day - 1) % CYCLE_DAYS) + 1;
  const idx = Math.floor((inCycle - 1) / SEASON_DAYS);
  return { season: SEASONS[idx], dayInSeason: ((inCycle - 1) % SEASON_DAYS) + 1, dayInCycle: inCycle };
}

/** Roll the day's weather. Rain chances follow the season. */
export function rollWeather(season) {
  const rainChance = { spring: 0.35, summer: 0.15, autumn: 0.3, winter: 0.25 }[season];
  const r = Math.random();
  if (r < rainChance) return { kind: 'rain', label: '🌧 Rain', note: 'Rain watered every bed for free.' };
  if (r < rainChance + 0.12) return { kind: 'cloud', label: '☁ Cloudy', note: 'Overcast skies. Soil dries slowly.' };
  return { kind: 'clear', label: '☀ Clear', note: 'A clear day over the vault garden.' };
}

/** How much a rainy day soaks the beds. */
export function rainAmount(weather) {
  return weather.kind === 'rain' ? 35 : 0;
}

/** Day or night tint for the canvas, from the hour of the in-game day. */
export function timeOfDay(dayProgress) {
  if (dayProgress < 0.15) return 'dawn';
  if (dayProgress < 0.75) return 'day';
  if (dayProgress < 0.9) return 'dusk';
  return 'night';
}

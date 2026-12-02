// soil.js — the ground itself remembers: moisture carries between days, fertility
// is spent by every harvest and fed back by compost and cover crops.
import { CROPS, growthStage, seasonMultiplier } from './crops.js';

export const PLOT_W = 96;
export const PLOT_H = 92;

export function emptyPlot() {
  return { crop: null, progress: 0, moisture: 55, fertility: 80, pest: false, pestDays: 0, wateredToday: false };
}

/** One watering: moisture rises, never past 100. */
export function waterPlot(plot, amount) {
  plot.moisture = Math.min(100, plot.moisture + amount);
  plot.wateredToday = true;
}

/** Compost feeds the soil back toward full fertility. */
export function compostPlot(plot, amount) {
  plot.fertility = Math.min(100, plot.fertility + amount);
}

/** Rain soaks every bed for free. */
export function rainOnPlot(plot, amount) {
  plot.moisture = Math.min(100, plot.moisture + amount);
}

/** Daily soil decay: moisture evaporates, faster in summer heat. */
export function dryPlot(plot, season) {
  const evap = season === 'summer' ? 22 : season === 'winter' ? 8 : 14;
  plot.moisture = Math.max(0, plot.moisture - evap);
  plot.wateredToday = false;
}

/**
 * Advance one planted plot by a day. Returns a note for the log, or null.
 * Growth needs moisture above the crop's thirst; fertility scales the speed;
 * off-season crops creep and may wither; pests eat progress.
 */
export function growPlot(plot, season, greenhouse) {
  if (!plot.crop) return null;
  const crop = CROPS[plot.crop];
  const seasonMult = greenhouse ? 1 : seasonMultiplier(crop, season);
  const thirsty = plot.moisture < crop.waterNeed;
  if (thirsty) return `${crop.name} is thirsty — no growth today.`;
  if (plot.pest) {
    plot.progress = Math.max(0, plot.progress - 0.15);
    plot.pestDays += 1;
    if (plot.pestDays >= 2) {
      const lost = crop.name;
      plot.crop = null; plot.progress = 0; plot.pest = false; plot.pestDays = 0;
      return `Blight moths devoured the ${lost}.`;
    }
    return `Pests are chewing the ${crop.name}.`;
  }
  let gain = (1 / crop.days) * seasonMult * (0.6 + 0.4 * (plot.fertility / 100));
  // Off-season gamble: a small chance the crop withers outright.
  if (!greenhouse && seasonMult < 1 && Math.random() < 0.08) {
    const lost = crop.name;
    plot.crop = null; plot.progress = 0;
    return `The ${lost} withered in the wrong season.`;
  }
  plot.progress = Math.min(1, plot.progress + gain);
  return null;
}

/** Harvest a ripe plot: returns the crop id, drains fertility, clears the bed. */
export function harvestPlot(plot) {
  if (!plot.crop || growthStage(CROPS[plot.crop], plot.progress) < 3) return null;
  const crop = CROPS[plot.crop];
  plot.crop = null;
  plot.progress = 0;
  plot.fertility = Math.max(0, plot.fertility - 15);
  if (crop.coverCrop) plot.fertility = Math.min(100, plot.fertility + 25);
  return crop.id;
}

/** Is this plot ready to pick? */
export function isRipe(plot) {
  return !!plot.crop && growthStage(CROPS[plot.crop], plot.progress) >= 3;
}

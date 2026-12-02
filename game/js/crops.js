// crops.js — every plant the vault can regrow: its growth clock, season love,
// water thirst, payoff, and what it becomes when crossed with a neighbour.
export const CROPS = {
  moonlettuce: {
    id: 'moonlettuce', name: 'Moonlettuce', color: '#8fd07a', dark: '#4d8a3f',
    days: 2, waterNeed: 30, sell: 8, season: 'spring', blurb: 'Fast pale greens. The vault\'s first success.',
    hybridWith: { sunpetal: 'dawnlettuce' },
  },
  sunpetal: {
    id: 'sunpetal', name: 'Sunpetal Marigold', color: '#f2b705', dark: '#c78d02',
    days: 2, waterNeed: 25, sell: 9, season: 'any', blurb: 'Cheerful cover crop. Feeds the soil when harvested.',
    coverCrop: true, hybridWith: { moonlettuce: 'dawnlettuce' },
  },
  crystalcarrot: {
    id: 'crystalcarrot', name: 'Crystal Carrot', color: '#ff9d5c', dark: '#d96f2a',
    days: 3, waterNeed: 35, sell: 16, season: 'autumn', blurb: 'Roots that glint like cut glass in autumn soil.',
    hybridWith: { frostberry: 'glacierroot' },
  },
  lumenleek: {
    id: 'lumenleek', name: 'Lumen Leek', color: '#bfe8a8', dark: '#6da85a',
    days: 3, waterNeed: 35, sell: 15, season: 'winter', blurb: 'Glows faintly on frosty mornings.',
    hybridWith: {},
  },
  embertomato: {
    id: 'embertomato', name: 'Ember Tomato', color: '#e8442e', dark: '#a8230f',
    days: 3, waterNeed: 45, sell: 22, season: 'summer', blurb: 'Warm to the touch, even before cooking.',
    hybridWith: { voidpepper: 'blazechili' },
  },
  starbean: {
    id: 'starbean', name: 'Starbean', color: '#7ec8e3', dark: '#3f8fb0',
    days: 4, waterNeed: 40, sell: 26, season: 'spring', blurb: 'Beans shaped like tiny five-pointed stars.',
    hybridWith: {},
  },
  frostberry: {
    id: 'frostberry', name: 'Frostberry', color: '#9db8e8', dark: '#5a7cc0',
    days: 4, waterNeed: 30, sell: 28, season: 'winter', blurb: 'Sweet only after the first hard frost.',
    hybridWith: { crystalcarrot: 'glacierroot' },
  },
  voidpepper: {
    id: 'voidpepper', name: 'Void Pepper', color: '#7a4a9e', dark: '#4d2a6b',
    days: 5, waterNeed: 50, sell: 38, season: 'summer', blurb: 'Dark, smoky heat. Handle with gloves.',
    hybridWith: { embertomato: 'blazechili' },
  },
  ghostpumpkin: {
    id: 'ghostpumpkin', name: 'Ghost Pumpkin', color: '#f2ead8', dark: '#b8ac8a',
    days: 6, waterNeed: 45, sell: 52, season: 'autumn', blurb: 'Pale as moonlight. The vault\'s slow treasure.',
    hybridWith: {},
  },
  titanmelon: {
    id: 'titanmelon', name: 'Titan Melon', color: '#5cb85c', dark: '#2f7a2f',
    days: 7, waterNeed: 60, sell: 85, season: 'summer', blurb: 'A week of patience for the heirloom of heirlooms.',
    hybridWith: {},
  },
  // Hybrids can only be bred, never bought.
  dawnlettuce: {
    id: 'dawnlettuce', name: 'Dawn Lettuce', color: '#ffd76a', dark: '#d99a2b',
    days: 2, waterNeed: 30, sell: 18, season: 'spring', blurb: 'Hybrid: Moonlettuce x Sunpetal. Tastes like sunrise.',
    hybrid: true, hybridWith: {},
  },
  blazechili: {
    id: 'blazechili', name: 'Blazechili', color: '#ff5a1f', dark: '#b02e05',
    days: 4, waterNeed: 50, sell: 55, season: 'summer', blurb: 'Hybrid: Ember Tomato x Void Pepper. Handle with care.',
    hybrid: true, hybridWith: {},
  },
  glacierroot: {
    id: 'glacierroot', name: 'Glacier Root', color: '#cfe8ff', dark: '#7aa8d8',
    days: 4, waterNeed: 30, sell: 48, season: 'winter', blurb: 'Hybrid: Frostberry x Crystal Carrot. Crunchy and cold.',
    hybrid: true, hybridWith: {},
  },
};

export const CROP_LIST = Object.values(CROPS);
// Seeds the shop sells (hybrids excluded — they must be bred).
export const SHOP_SEEDS = CROP_LIST.filter((c) => !c.hybrid);
export const STARTER_SEEDS = { moonlettuce: 4, sunpetal: 3, crystalcarrot: 2, embertomato: 2 };

/** Growth stages a crop passes through: 0 sprout, 1 growing, 2 maturing, 3 ripe. */
export function growthStage(crop, progress) {
  if (progress >= 1) return 3;
  if (progress >= 0.66) return 2;
  if (progress >= 0.33) return 1;
  return 0;
}

/** Season multiplier: 2x in its season, 0.5x out of it (1x for any-season crops). */
export function seasonMultiplier(crop, season) {
  if (crop.season === 'any') return 1;
  return crop.season === season ? 2 : 0.5;
}

/** Two adjacent crops may cross: returns the hybrid id or null. */
export function hybridOf(a, b) {
  if (!a || !b || a === b) return null;
  return CROPS[a].hybridWith[b] || CROPS[b].hybridWith[a] || null;
}

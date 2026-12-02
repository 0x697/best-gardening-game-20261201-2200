// state.js — the vault's ledger: coins, seeds, harvest, beds, tools, contracts,
// and the save that keeps it all in localStorage between visits.
import { STARTER_SEEDS, SHOP_SEEDS } from './crops.js';
import { emptyPlot } from './soil.js';
import { topUpContracts } from './contracts.js';

export const SAVE_KEY = 'seed-vault-revival-save-v1';
export const BED_ROWS = 3;
export const BED_COLS = 6;

export const SHOP_ITEMS = [
  { id: 'bed', name: 'New Garden Bed', desc: 'One more bed of 6 plots.', price: 150, repeatable: true, max: 2 },
  { id: 'can2', name: 'Brass Watering Can', desc: 'Waters a 3x3 patch at once.', price: 100, repeatable: false },
  { id: 'compost', name: 'Compost Bin', desc: 'Unlocks the compost tool: feed tired soil.', price: 80, repeatable: false },
  { id: 'greenhouse', name: 'Glass Greenhouse', desc: 'Off-season penalty lifted for every crop.', price: 300, repeatable: false },
  { id: 'seeds-mix', name: 'Mixed Seed Packet', desc: '2 random shop seeds for the vault.', price: 25, repeatable: true },
];

export function newGame() {
  const beds = [];
  for (let b = 0; b < BED_ROWS; b++) {
    const plots = [];
    for (let p = 0; p < BED_COLS; p++) plots.push(emptyPlot());
    beds.push(plots);
  }
  const state = {
    coins: 60,
    day: 1,
    seeds: { ...STARTER_SEEDS },
    harvest: {},
    beds,
    extraBeds: 0,
    tools: { can2: false, compost: false, greenhouse: false },
    contracts: [],
    sandbox: false,
    weather: { kind: 'clear', label: '☀ Clear', note: '' },
    log: [],
    muted: false,
    totalHarvested: 0,
    totalEarned: 0,
    hybridsBred: 0,
  };
  state.contracts = topUpContracts([], 1);
  state.log = ['The vault doors open. The last seeds are yours to keep.'];
  return state;
}

export function saveGame(state) {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(state));
  } catch {
    // Private mode or full storage: the game still plays, it just forgets.
  }
}

export function loadGame() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.beds) || typeof parsed.day !== 'number') return null;
    return parsed;
  } catch {
    return null;
  }
}

export function clearSave() {
  try { localStorage.removeItem(SAVE_KEY); } catch { /* ignore */ }
}

/** Total seeds across every packet. */
export function seedTotal(state) {
  return Object.values(state.seeds).reduce((a, b) => a + b, 0);
}

/** Total harvested produce in the store. */
export function harvestTotal(state) {
  return Object.values(state.harvest).reduce((a, b) => a + b, 0);
}

/** How many plots the garden has, beds included. */
export function plotCount(state) {
  return state.beds.reduce((a, bed) => a + bed.length, 0);
}

/** Buy a shop item. Returns a message for the log, or null when it cannot be bought. */
export function buyItem(state, itemId) {
  const item = SHOP_ITEMS.find((s) => s.id === itemId);
  if (!item) return null;
  if (state.coins < item.price) return 'Not enough coins for that.';
  if (itemId === 'bed') {
    if (state.extraBeds >= 2) return 'The garden cannot hold more beds.';
    state.extraBeds += 1;
    const plots = [];
    for (let p = 0; p < BED_COLS; p++) plots.push(emptyPlot());
    state.beds.push(plots);
  } else if (itemId === 'can2') {
    if (state.tools.can2) return 'You already own the brass can.';
    state.tools.can2 = true;
  } else if (itemId === 'compost') {
    if (state.tools.compost) return 'You already own a compost bin.';
    state.tools.compost = true;
  } else if (itemId === 'greenhouse') {
    if (state.tools.greenhouse) return 'The greenhouse is already built.';
    state.tools.greenhouse = true;
  } else if (itemId === 'seeds-mix') {
    for (let i = 0; i < 2; i++) {
      const seed = SHOP_SEEDS[Math.floor(Math.random() * SHOP_SEEDS.length)];
      state.seeds[seed.id] = (state.seeds[seed.id] || 0) + 1;
    }
  }
  state.coins -= item.price;
  return `Bought: ${item.name}.`;
}

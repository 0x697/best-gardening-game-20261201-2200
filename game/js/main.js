// main.js — Seed Vault Revival: wires state, soil, seasons, contracts, sound and
// rendering together, and handles every click, key and day that passes.
import { CROPS, CROP_LIST, SHOP_SEEDS, growthStage, hybridOf, seasonMultiplier } from './crops.js';
import { waterPlot, compostPlot, rainOnPlot, dryPlot, growPlot, harvestPlot, isRipe } from './soil.js';
import { seasonForDay, rollWeather, rainAmount, SEASONS, SEASON_INFO, CYCLE_DAYS } from './seasons.js';
import { topUpContracts, expireContracts, canDeliver, deliverContract, daysLeft } from './contracts.js';
import { sfx, setMuted } from './audio.js';
import { newGame, saveGame, loadGame, clearSave, seedTotal, harvestTotal, SHOP_ITEMS, buyItem } from './state.js';
import { drawGarden, plotAt } from './render.js';

const $ = (id) => document.getElementById(id);
const canvas = $('garden');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const demoName = params.get('demo');

let state = loadGame();
if (!state || demoName) state = newGame();
let selectedSeed = 'moonlettuce';
let tool = 'water';
const ui = { hover: null, mouse: null, tool: 'water' };
let lastTime = performance.now();

/* ---------------- demo states: fixed garden states for screenshots ---------------- */
function setPlot(bed, plot, cropId, progress, moisture = 65, fertility = 80, pest = false) {
  const p = state.beds[bed][plot];
  p.crop = cropId; p.progress = progress; p.moisture = moisture; p.fertility = fertility; p.pest = pest;
}

function applyDemo(name) {
  if (name === 'cover') {
    state.day = 3; state.coins = 128;
    state.seeds = { moonlettuce: 5, sunpetal: 4, crystalcarrot: 3, embertomato: 3, starbean: 2, frostberry: 2 };
    state.harvest = { moonlettuce: 3, sunpetal: 2 };
    setPlot(0, 0, 'moonlettuce', 0.1, 80); setPlot(0, 1, 'sunpetal', 0.45, 55);
    setPlot(0, 2, 'embertomato', 0.75, 70); setPlot(0, 3, 'crystalcarrot', 1, 40);
    setPlot(0, 4, 'starbean', 0.5, 60); setPlot(0, 5, 'frostberry', 0.7, 85);
    setPlot(1, 0, 'ghostpumpkin', 0.4, 50); setPlot(1, 1, 'titanmelon', 0.12, 75);
    setPlot(1, 2, 'lumenleek', 1, 35); setPlot(1, 3, 'voidpepper', 0.68, 60);
    setPlot(1, 4, 'moonlettuce', 1, 45); setPlot(1, 5, 'sunpetal', 0.2, 90);
    setPlot(2, 0, 'embertomato', 0.9, 55, 60, true); setPlot(2, 1, 'starbean', 0.3, 70);
    setPlot(2, 3, 'crystalcarrot', 0.55, 65); setPlot(2, 4, 'frostberry', 0.85, 50);
    setPlot(2, 5, 'ghostpumpkin', 1, 40, 30);
    log('A fine morning in the vault garden. The beds are alive at every stage.');
  } else if (name === 'contracts') {
    state.day = 6; state.coins = 240;
    state.seeds = { moonlettuce: 3, embertomato: 4, frostberry: 3, voidpepper: 2, starbean: 2 };
    state.harvest = { embertomato: 4, moonlettuce: 2, frostberry: 1 };
    state.contracts = [
      { id: 'd1', client: 'The Old Botanist', clientWant: 'a taste of the world before the blight', crop: 'embertomato', qty: 4, deadline: 8, rewardCoins: 196, rewardSeed: 'frostberry', rewardSeedQty: 2, status: 'open' },
      { id: 'd2', client: 'Dr. Amara Vale', clientWant: 'material for her extinction research', crop: 'frostberry', qty: 3, deadline: 11, rewardCoins: 188, rewardSeed: 'voidpepper', rewardSeedQty: 2, status: 'open' },
      { id: 'd3', client: 'The Harvest Festival', clientWant: 'a showpiece for the autumn table', crop: 'ghostpumpkin', qty: 2, deadline: 13, rewardCoins: 228, rewardSeed: null, rewardSeedQty: 0, status: 'open' },
    ];
    setPlot(0, 0, 'embertomato', 1, 40); setPlot(0, 1, 'embertomato', 0.8, 60);
    setPlot(0, 2, 'frostberry', 0.6, 70); setPlot(0, 3, 'frostberry', 0.5, 65);
    setPlot(0, 4, 'ghostpumpkin', 0.45, 55); setPlot(0, 5, 'moonlettuce', 1, 50);
    setPlot(1, 1, 'starbean', 0.7, 60); setPlot(1, 2, 'voidpepper', 0.4, 75);
    setPlot(1, 4, 'sunpetal', 1, 45);
    log('The Botanist\'s contract is ready to deliver. Four ember tomatoes, on time.');
  } else if (name === 'harvest') {
    state.day = 9; state.coins = 310;
    state.seeds = { moonlettuce: 6, sunpetal: 5, titanmelon: 1, ghostpumpkin: 2 };
    state.harvest = { moonlettuce: 6, sunpetal: 4, crystalcarrot: 3, embertomato: 2 };
    setPlot(0, 0, 'moonlettuce', 1, 30); setPlot(0, 1, 'sunpetal', 1, 35);
    setPlot(0, 2, 'crystalcarrot', 1, 40); setPlot(0, 3, 'embertomato', 1, 45);
    setPlot(0, 4, 'starbean', 1, 30); setPlot(0, 5, 'frostberry', 1, 50);
    setPlot(1, 0, 'ghostpumpkin', 0.85, 60); setPlot(1, 1, 'titanmelon', 0.5, 70);
    setPlot(1, 3, 'lumenleek', 1, 40); setPlot(1, 4, 'voidpepper', 1, 55);
    log('Harvest day. The beds are heavy and the store is filling up.');
  } else if (name === 'autumn') {
    state.day = 16; state.coins = 175; // Autumn, day 2 of the season.
    state.weather = { kind: 'rain', label: '🌧 Rain', note: 'Rain watered every bed for free.' };
    state.seeds = { crystalcarrot: 4, ghostpumpkin: 3, frostberry: 2, moonlettuce: 2 };
    state.harvest = { crystalcarrot: 5, ghostpumpkin: 1 };
    setPlot(0, 0, 'crystalcarrot', 0.8, 95); setPlot(0, 1, 'ghostpumpkin', 0.6, 90);
    setPlot(0, 2, 'crystalcarrot', 1, 85); setPlot(0, 3, 'moonlettuce', 0.4, 90);
    setPlot(0, 4, 'frostberry', 0.7, 88); setPlot(0, 5, 'ghostpumpkin', 1, 92);
    setPlot(1, 0, 'embertomato', 0.3, 95, 45); setPlot(1, 2, 'starbean', 0.5, 90);
    setPlot(1, 3, 'sunpetal', 1, 85); setPlot(1, 5, 'titanmelon', 0.25, 90, 55);
    log('Autumn rain soaks the beds. The summer crops sulk; the autumn ones thrive.');
  }
  if (name) {
    state.contracts = state.contracts.length ? state.contracts : topUpContracts([], state.day);
    tool = 'water';
    ui.tool = 'water';
  }
}
if (demoName) applyDemo(demoName);

/* ---------------- logging, toasts ---------------- */
let toastTimer = null;
function toast(msg) {
  const el = $('toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2400);
}

function log(msg) {
  state.log.unshift(msg);
  if (state.log.length > 40) state.log.length = 40;
  renderLog();
}

/* ---------------- DOM rendering ---------------- */
function renderTopbar() {
  $('coins').textContent = state.coins;
  $('seed-count').textContent = seedTotal(state);
  $('harvest-count').textContent = harvestTotal(state);
  const { season, dayInSeason } = seasonForDay(state.day);
  const info = SEASON_INFO[season];
  $('day-label').textContent = `Day ${state.day}`;
  $('season-label').textContent = `${info.label} · day ${dayInSeason} of 7`;
  $('weather-label').textContent = state.weather.label;
  // Calendar: one 28-day cycle, seasons in four colour bands.
  const cal = $('calendar');
  cal.innerHTML = '';
  const { dayInCycle } = seasonForDay(state.day);
  for (let d = 1; d <= CYCLE_DAYS; d++) {
    const cell = document.createElement('div');
    const s = SEASONS[Math.floor((d - 1) / 7)];
    cell.className = `cal-cell ${s}${d === dayInCycle ? ' today' : ''}${d < dayInCycle ? ' past' : ''}`;
    cell.textContent = d;
    cell.title = `${SEASON_INFO[s].label} ${((d - 1) % 7) + 1}`;
    cal.appendChild(cell);
  }
  $('greenhouse-badge').classList.toggle('hidden', !state.tools.greenhouse);
  $('mode-toggle').textContent = state.sandbox ? 'Sandbox: On' : 'Sandbox: Off';
  $('mode-toggle').classList.toggle('active', state.sandbox);
  $('mute-toggle').textContent = state.muted ? '♪ Muted' : '♪ Sound';
}

const TOOLS = [
  { id: 'water', name: '💧 Watering Can', desc: 'Water a bed. Crops grow only in moist soil.', key: 'W' },
  { id: 'plant', name: '🌱 Plant Seed', desc: 'Plant the selected seed in an empty bed.', key: 'P' },
  { id: 'harvest', name: '🧺 Harvest', desc: 'Pick ripe crops into the harvest store.', key: 'H' },
  { id: 'compost', name: '♻ Compost', desc: 'Feed tired soil back to full fertility.', key: 'C', needs: 'compost' },
];

function renderTools() {
  const wrap = $('tools');
  wrap.innerHTML = '';
  for (const t of TOOLS) {
    const owned = !t.needs || state.tools[t.needs];
    const btn = document.createElement('button');
    btn.className = `tool-btn${tool === t.id ? ' selected' : ''}`;
    btn.disabled = !owned;
    btn.innerHTML = `<b>${t.name}</b><small>${owned ? t.desc : 'Buy a Compost Bin first.'} [${t.key}]</small>`;
    btn.onclick = () => { tool = t.id; ui.tool = t.id; renderTools(); renderHint(); };
    wrap.appendChild(btn);
  }
}

function renderHint() {
  const hints = {
    water: state.tools.can2 ? 'Brass can: waters a 3x3 patch at once.' : 'Watering can: click a bed to water it.',
    plant: `Planting: ${CROPS[selectedSeed].name}. Pick a seed, then click an empty bed.`,
    harvest: 'Harvest: click a ripe crop (gold ring) to pick it.',
    compost: 'Compost: click a tired bed to feed its soil.',
  };
  $('tool-hint').textContent = hints[tool] || '';
}

function renderSeeds() {
  const list = $('seed-list');
  list.innerHTML = '';
  $('seed-panel-count').textContent = `(${seedTotal(state)} packets)`;
  const owned = CROP_LIST.filter((c) => (state.seeds[c.id] || 0) > 0);
  const locked = CROP_LIST.filter((c) => !(state.seeds[c.id] || 0));
  for (const crop of owned) {
    const row = document.createElement('div');
    row.className = `seed-row${selectedSeed === crop.id ? ' selected' : ''}`;
    row.innerHTML = `<span class="dot" style="background:${crop.color}"></span>
      <span class="name">${crop.name}<small>${crop.days}d · ${SEASON_INFO[crop.season]?.label || 'Any season'} · sells ${crop.sell}c</small></span>
      <span class="qty">×${state.seeds[crop.id]}</span>`;
    row.onclick = () => { selectedSeed = crop.id; tool = 'plant'; ui.tool = 'plant'; renderSeeds(); renderTools(); renderHint(); };
    list.appendChild(row);
  }
  for (const crop of locked) {
    const row = document.createElement('div');
    row.className = 'seed-row locked';
    row.innerHTML = `<span class="dot" style="background:${crop.color};opacity:.4"></span>
      <span class="name">${crop.name}${crop.hybrid ? ' (hybrid — breed it)' : ''}<small>${crop.blurb}</small></span>
      <span class="qty">×0</span>`;
    list.appendChild(row);
  }
  if (!owned.length) list.innerHTML = '<p class="empty-note">The vault is empty. Buy a seed packet in the workshop.</p>';
}

function renderHarvest() {
  const list = $('harvest-list');
  list.innerHTML = '';
  $('harvest-panel-count').textContent = `(${harvestTotal(state)} produce)`;
  const entries = Object.entries(state.harvest);
  if (!entries.length) {
    list.innerHTML = '<p class="empty-note">Nothing harvested yet. Ripe crops wear a gold ring.</p>';
  }
  for (const [id, qty] of entries) {
    const crop = CROPS[id];
    const row = document.createElement('div');
    row.className = 'harvest-row';
    row.innerHTML = `<span class="dot" style="background:${crop.color}"></span>
      <span class="name">${crop.name}<small>sells ${crop.sell}c each</small></span>
      <span class="qty">×${qty}</span>`;
    list.appendChild(row);
  }
  $('sell-all').disabled = !entries.length;
}

function renderContracts() {
  const list = $('contract-list');
  list.innerHTML = '';
  const open = state.contracts.filter((c) => c.status === 'open');
  const done = state.contracts.filter((c) => c.status === 'done').slice(0, 2);
  if (state.sandbox) {
    list.innerHTML = '<p class="empty-note">Sandbox mode: contracts paused. Experiment freely.</p>';
    return;
  }
  if (!open.length) list.innerHTML = '<p class="empty-note">No open contracts. New clients arrive at dawn.</p>';
  for (const c of open) {
    const left = daysLeft(c, state.day);
    const crop = CROPS[c.crop];
    const have = state.harvest[c.crop] || 0;
    const ready = canDeliver(c, state.harvest);
    const div = document.createElement('div');
    div.className = `contract${left <= 1 ? ' urgent' : ''}`;
    div.innerHTML = `<h3>${c.client}</h3>
      <p>“${c.clientWant}” — deliver <b>${c.qty}× ${crop.name}</b>.</p>
      <p class="progress">In store: ${have}/${c.qty} ${crop.name}</p>
      <p class="reward">Reward: ${c.rewardCoins} coins${c.rewardSeed ? ` + 2× ${CROPS[c.rewardSeed].name} seeds` : ''}</p>
      <p class="deadline">${left <= 0 ? 'Due today!' : `${left} day${left === 1 ? '' : 's'} left (by Day ${c.deadline})`}</p>`;
    const btn = document.createElement('button');
    btn.className = 'btn primary';
    btn.textContent = ready ? 'Deliver harvest' : 'Not ready yet';
    btn.disabled = !ready;
    btn.onclick = () => deliver(c);
    div.appendChild(btn);
    list.appendChild(div);
  }
  for (const c of done) {
    const div = document.createElement('div');
    div.className = 'contract';
    div.innerHTML = `<h3>✓ ${c.client}</h3><p>Delivered ${c.qty}× ${CROPS[c.crop].name}. Contract complete.</p>`;
    list.appendChild(div);
  }
}

function renderShop() {
  const list = $('shop-list');
  list.innerHTML = '';
  for (const item of SHOP_ITEMS) {
    const owned = item.id === 'bed' ? state.extraBeds >= item.max
      : item.id === 'can2' ? state.tools.can2
      : item.id === 'compost' ? state.tools.compost
      : item.id === 'greenhouse' ? state.tools.greenhouse : false;
    const div = document.createElement('div');
    div.className = `shop-item${owned ? ' owned' : ''}`;
    div.innerHTML = `<span class="info"><b>${item.name}</b><small>${item.desc}</small></span>
      <span class="price">${owned ? 'Owned' : `${item.price}c`}</span>`;
    const btn = document.createElement('button');
    btn.className = 'btn';
    btn.textContent = 'Buy';
    btn.disabled = owned || state.coins < item.price;
    btn.onclick = () => {
      const msg = buyItem(state, item.id);
      if (msg) { log(msg); toast(msg); sfx.coin(); }
      renderAll();
    };
    div.appendChild(btn);
    list.appendChild(div);
  }
}

function renderLog() {
  const ul = $('log');
  ul.innerHTML = '';
  for (const entry of state.log.slice(0, 12)) {
    const li = document.createElement('li');
    li.textContent = entry;
    ul.appendChild(li);
  }
}

function renderAll() {
  // The canvas grows with the garden: no dead grass below the last bed.
  canvas.height = 18 + state.beds.length * (92 + 16) + 8;
  renderTopbar();
  renderTools();
  renderHint();
  renderSeeds();
  renderHarvest();
  renderContracts();
  renderShop();
  renderLog();
}

/* ---------------- actions ---------------- */
function deliver(contract) {
  const payout = deliverContract(contract, state);
  state.totalEarned += payout.coins;
  log(`Delivered ${contract.qty}× ${CROPS[contract.crop].name} to ${contract.client} (+${payout.coins} coins${payout.seed ? `, +${payout.seedQty}× ${payout.seed} seeds` : ''}).`);
  toast(`Contract complete! +${payout.coins} coins`);
  sfx.contract();
  if (!state.sandbox) state.contracts = topUpContracts(state.contracts, state.day);
  saveIfReal();
  renderAll();
}

function saveIfReal() {
  if (!demoName) saveGame(state);
}

function plantAt(bed, plot) {
  const p = state.beds[bed][plot];
  if (p.crop) return;
  if ((state.seeds[selectedSeed] || 0) <= 0) { toast('No seeds of that kind left.'); sfx.error(); return; }
  p.crop = selectedSeed;
  p.progress = 0;
  state.seeds[selectedSeed] -= 1;
  log(`Planted ${CROPS[selectedSeed].name} in Bed ${bed + 1}.`);
  sfx.plant();
  saveIfReal();
  renderAll();
}

function waterAt(bed, plot) {
  const targets = [];
  if (state.tools.can2) {
    for (let b = bed - 1; b <= bed + 1; b++) {
      for (let p = plot - 1; p <= plot + 1; p++) {
        if (state.beds[b] && state.beds[b][p]) targets.push(state.beds[b][p]);
      }
    }
  } else {
    targets.push(state.beds[bed][plot]);
  }
  for (const t of targets) waterPlot(t, 45);
  sfx.water();
  renderAll();
}

function harvestAt(bed, plot) {
  const p = state.beds[bed][plot];
  if (!isRipe(p)) { toast('Not ripe yet — the gold ring means ready.'); sfx.error(); return; }
  const id = harvestPlot(p);
  state.harvest[id] = (state.harvest[id] || 0) + 1;
  state.totalHarvested += 1;
  log(`Harvested ${CROPS[id].name}.`);
  toast(`Harvested ${CROPS[id].name}!`);
  sfx.harvest();
  saveIfReal();
  renderAll();
}

function shooPest(bed, plot) {
  const p = state.beds[bed][plot];
  p.pest = false;
  p.pestDays = 0;
  log('Shooed the blight moths away.');
  sfx.pest();
  saveIfReal();
  renderAll();
}

function onPlotClick(bed, plot) {
  const p = state.beds[bed][plot];
  if (p.pest) { shooPest(bed, plot); return; }
  if (tool === 'water') waterAt(bed, plot);
  else if (tool === 'plant') {
    if (isRipe(p)) harvestAt(bed, plot);
    else plantAt(bed, plot);
  } else if (tool === 'harvest') harvestAt(bed, plot);
  else if (tool === 'compost') {
    compostPlot(p, 35);
    log(`Composted Bed ${bed + 1}. The soil smells rich again.`);
    sfx.plant();
    saveIfReal();
    renderAll();
  }
}

/** Cross-breeding: neighbours that are compatible may leave a hybrid seed behind. */
function checkHybrids() {
  for (let b = 0; b < state.beds.length; b++) {
    const bed = state.beds[b];
    for (let p = 0; p < bed.length - 1; p++) {
      const a = bed[p].crop;
      const c = bed[p + 1].crop;
      const hybrid = hybridOf(a, c);
      if (hybrid && Math.random() < 0.35) {
        state.seeds[hybrid] = (state.seeds[hybrid] || 0) + 1;
        state.hybridsBred += 1;
        log(`Cross-breeding! ${CROPS[a].name} and ${CROPS[c].name} made a ${CROPS[hybrid].name} seed.`);
        toast(`Hybrid bred: ${CROPS[hybrid].name} seed!`);
        sfx.hybrid();
      }
    }
  }
}

function endDay() {
  const { season } = seasonForDay(state.day);
  const notes = [];
  for (const bed of state.beds) {
    for (const plot of bed) {
      const note = growPlot(plot, season, state.tools.greenhouse);
      if (note) notes.push(note);
      dryPlot(plot, season);
    }
  }
  // Weather for the day just ended waters the beds.
  const rain = rainAmount(state.weather);
  if (rain > 0) {
    for (const bed of state.beds) for (const plot of bed) rainOnPlot(plot, rain);
  }
  // Pests arrive: a moth settles on a random planted plot.
  if (Math.random() < 0.25) {
    const planted = [];
    state.beds.forEach((bed, b) => bed.forEach((plot, p) => { if (plot.crop && !plot.pest) planted.push([b, p]); }));
    if (planted.length) {
      const [b, p] = planted[Math.floor(Math.random() * planted.length)];
      state.beds[b][p].pest = true;
      state.beds[b][p].pestDays = 0;
      notes.push(`Blight moths settled on Bed ${b + 1}. Click them away!`);
      sfx.pest();
    }
  }
  checkHybrids();
  state.day += 1;
  if (!state.sandbox) {
    const expired = expireContracts(state.contracts, state.day);
    if (expired) notes.push(`${expired} contract${expired === 1 ? '' : 's'} expired unfulfilled.`);
    state.contracts = topUpContracts(state.contracts, state.day);
  }
  const next = seasonForDay(state.day);
  state.weather = rollWeather(next.season);
  const seasonChanged = next.season !== season;
  log(`Day ${state.day} dawns — ${SEASON_INFO[next.season].label}${seasonChanged ? ' has arrived' : ''}. ${state.weather.note}`);
  for (const n of notes.slice(0, 3)) log(n);
  if (seasonChanged) toast(`${SEASON_INFO[next.season].label} has arrived!`);
  sfx.newDay();
  saveIfReal();
  renderAll();
}

function sellAll() {
  let total = 0;
  for (const [id, qty] of Object.entries(state.harvest)) total += CROPS[id].sell * qty;
  if (!total) return;
  state.coins += total;
  state.totalEarned += total;
  state.harvest = {};
  log(`Sold the whole harvest for ${total} coins.`);
  toast(`Sold harvest: +${total} coins`);
  sfx.coin();
  saveIfReal();
  renderAll();
}

/* ---------------- input ---------------- */
function canvasPos(evt) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((evt.clientX - rect.left) / rect.width) * canvas.width,
    y: ((evt.clientY - rect.top) / rect.height) * canvas.height,
  };
}

canvas.addEventListener('mousemove', (evt) => {
  ui.mouse = canvasPos(evt);
  ui.hover = plotAt(ui.mouse.x, ui.mouse.y, state);
  if (ui.hover) {
    const p = state.beds[ui.hover.bed][ui.hover.plot];
    const crop = p.crop ? CROPS[p.crop] : null;
    const stage = crop ? growthStage(crop, p.progress) : -1;
    const stageName = ['Sprout', 'Growing', 'Maturing', 'Ripe — ready to pick'][stage] || '';
    $('plot-info').textContent = crop
      ? `Bed ${ui.hover.bed + 1}, plot ${ui.hover.plot + 1}: ${crop.name} — ${stageName} (${Math.round(p.progress * 100)}%), moisture ${Math.round(p.moisture)}%, fertility ${Math.round(p.fertility)}%${p.pest ? ' — PESTS!' : ''}`
      : `Bed ${ui.hover.bed + 1}, plot ${ui.hover.plot + 1}: empty soil — moisture ${Math.round(p.moisture)}%, fertility ${Math.round(p.fertility)}%`;
    const pests = state.beds.flat().filter((pl) => pl.pest).length;
    $('pest-alert').textContent = pests ? `⚠ ${pests} bed${pests === 1 ? '' : 's'} with blight moths — click them away!` : '';
  } else {
    $('plot-info').textContent = 'Hover a bed to inspect it.';
  }
});
canvas.addEventListener('mouseleave', () => { ui.mouse = null; ui.hover = null; });
canvas.addEventListener('click', (evt) => {
  const pos = canvasPos(evt);
  const hit = plotAt(pos.x, pos.y, state);
  if (hit) onPlotClick(hit.bed, hit.plot);
});

document.addEventListener('keydown', (evt) => {
  const k = evt.key.toLowerCase();
  if (k === 'w') { tool = 'water'; ui.tool = 'water'; }
  else if (k === 'p') { tool = 'plant'; ui.tool = 'plant'; }
  else if (k === 'h') { tool = 'harvest'; ui.tool = 'harvest'; }
  else if (k === 'c' && state.tools.compost) { tool = 'compost'; ui.tool = 'compost'; }
  else if (k === 'e') { endDay(); return; }
  else if (k === 'm') { toggleMute(); return; }
  else return;
  renderTools();
  renderHint();
});

$('end-day').onclick = endDay;
$('sell-all').onclick = sellAll;
$('help-btn').onclick = () => $('help-overlay').classList.remove('hidden');
$('help-close').onclick = () => $('help-overlay').classList.add('hidden');
$('help-overlay').addEventListener('click', (evt) => {
  if (evt.target.id === 'help-overlay') $('help-overlay').classList.add('hidden');
});
function toggleMute() {
  state.muted = !state.muted;
  setMuted(state.muted);
  renderTopbar();
  saveIfReal();
}
$('mute-toggle').onclick = toggleMute;
$('mode-toggle').onclick = () => {
  state.sandbox = !state.sandbox;
  if (state.sandbox) {
    for (const crop of SHOP_SEEDS) state.seeds[crop.id] = (state.seeds[crop.id] || 0) + 10;
    log('Sandbox mode: season timer off, contracts paused, vault restocked for experiments.');
    toast('Sandbox mode — experiment freely!');
  } else {
    log('Back to the contract campaign. The clients are waiting.');
  }
  saveIfReal();
  renderAll();
};

/* ---------------- boot ---------------- */
setMuted(state.muted);
renderAll();
if (!demoName && !loadGame()) $('help-overlay').classList.remove('hidden');

// Animation loop: pests flutter, the watering can follows the hand.
function frame(now) {
  drawGarden(ctx, state, ui, now);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// For play-testing and screenshots: the live game state, reachable from the console.
window.__SV = { state, endDay, plantAt, waterAt, harvestAt, CROPS };

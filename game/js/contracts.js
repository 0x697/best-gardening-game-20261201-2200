// contracts.js — the Restoration Contracts board: clients who pay coins and rare
// seeds for extinct harvests, delivered before a deadline.
import { CROPS, CROP_LIST } from './crops.js';

const CLIENTS = [
  { name: 'The Old Botanist', want: 'a taste of the world before the blight' },
  { name: 'Seed Bank of the North', want: 'samples to rebuild their own vault' },
  { name: 'The Harvest Festival', want: 'a showpiece for the autumn table' },
  { name: 'Dr. Amara Vale', want: 'material for her extinction research' },
  { name: 'The Rooftop Commune', want: 'food for a winter of shared meals' },
  { name: 'The Seed Library', want: 'a living copy for the public shelves' },
];

let contractSeq = 0;

function pickCrop(rng) {
  const pool = CROP_LIST.filter((c) => !c.hybrid);
  return pool[Math.floor(rng() * pool.length)];
}

/** Make one fresh contract for the current day. */
export function makeContract(day, rng = Math.random) {
  const crop = pickCrop(rng);
  const qty = 2 + Math.floor(rng() * 3); // 2–4
  const client = CLIENTS[Math.floor(rng() * CLIENTS.length)];
  const deadline = day + 4 + Math.floor(rng() * 5); // 4–8 days out
  const rewardCoins = crop.sell * qty * 2 + 20;
  const rewardSeed = rng() < 0.5 ? pickCrop(rng).id : null;
  contractSeq += 1;
  return {
    id: `c${contractSeq}-${day}`,
    client: client.name, clientWant: client.want,
    crop: crop.id, qty, deadline,
    rewardCoins, rewardSeed, rewardSeedQty: rewardSeed ? 2 : 0,
    status: 'open',
  };
}

/** Keep three open contracts on the board. */
export function topUpContracts(contracts, day) {
  const open = contracts.filter((c) => c.status === 'open');
  const made = [];
  while (open.length + made.length < 3) {
    const c = makeContract(day);
    made.push(c);
  }
  return [...contracts, ...made];
}

/** Expire contracts whose deadline passed without delivery. */
export function expireContracts(contracts, day) {
  let expired = 0;
  for (const c of contracts) {
    if (c.status === 'open' && c.deadline < day) { c.status = 'expired'; expired += 1; }
  }
  return expired;
}

/** Can the harvest store fulfil this contract right now? */
export function canDeliver(contract, harvest) {
  return (harvest[contract.crop] || 0) >= contract.qty;
}

/** Deliver: take the produce, pay coins and bonus seeds. Returns the payout. */
export function deliverContract(contract, state) {
  state.harvest[contract.crop] -= contract.qty;
  if (state.harvest[contract.crop] <= 0) delete state.harvest[contract.crop];
  contract.status = 'done';
  state.coins += contract.rewardCoins;
  if (contract.rewardSeed) {
    state.seeds[contract.rewardSeed] = (state.seeds[contract.rewardSeed] || 0) + contract.rewardSeedQty;
  }
  return {
    coins: contract.rewardCoins,
    seed: contract.rewardSeed ? CROPS[contract.rewardSeed].name : null,
    seedQty: contract.rewardSeedQty,
  };
}

/** Days left before the deadline, from today. */
export function daysLeft(contract, day) {
  return contract.deadline - day;
}

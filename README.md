[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/0x697/best-gardening-game-20261201-2200/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/0x697/best-gardening-game-20261201-2200/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

# Seed Vault Revival

A gardening game for the make.fun "Make the best gardening game" bounty.

You are the keeper of the last seed vault after the blight wiped out the old
cultivars. Regrow extinct plants from vault seed packets, fulfil restoration
contracts for clients who pay coins and rare seeds, cross-breed hybrids, and
mind the soil — it remembers everything.

## Play

Open `game/index.html` in a desktop browser (or `node serve.ts` and visit
http://localhost:8080). No build step, no network requests, all art drawn in
code and all sounds synthesised with WebAudio.

- **Plant** a seed from the Seed Vault into an empty bed, then **water** it.
  Crops grow only in moist soil.
- **End Day** to advance growth. Rain waters the beds for free; blight moths
  must be clicked away before they eat a crop.
- **Harvest** ripe crops (gold ring) into the Harvest Store, then **deliver**
  them to Restoration Contracts before their deadline, or sell them for coins.
- **Seasons** last 7 days each on the 28-day calendar. Crops grow twice as
  fast in their season and creep — sometimes wither — outside it. The
  greenhouse lifts the off-season penalty.
- **Soil** loses fertility with every harvest. Compost it, or plant Sunpetal
  Marigold as a cover crop to feed it back.
- **Cross-breeding**: plant two compatible crops side by side and a hybrid
  seed (Dawn Lettuce, Blazechili, Glacier Root) may appear in your vault.
- **Workshop**: spend coins on new beds, a brass watering can (waters 3x3),
  a compost bin, and the greenhouse.
- **Sandbox mode** turns the season timer and contracts off for free
  experimenting. Progress saves to localStorage.

## Layout

- `game/index.html` — page shell and panels
- `game/css/style.css` — garden palette and layout
- `game/js/crops.js` — crop definitions, growth stages, hybrids
- `game/js/soil.js` — moisture, fertility, growth, harvest
- `game/js/seasons.js` — 4-season calendar and weather
- `game/js/contracts.js` — restoration contracts board
- `game/js/audio.js` — synthesised WebAudio sounds
- `game/js/state.js` — save/load, shop, game state
- `game/js/render.js` — canvas drawing: beds, crops, pests, watering can
- `game/js/main.js` — input, day flow, UI wiring, demo states
- `main.ts` — hands the game in: copies `game/` and `screenshots/` to
  `/output` and writes `dossier.json`
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged
- `screenshots/` — real renders of the game (cover first)

## Screenshots

`?demo=cover|contracts|harvest|autumn` opens fixed garden states used for the
submitted screenshots.

# Sprout & Season — a gardening game

[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/orangesummertime/gardening-game-20261201/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/orangesummertime/gardening-game-20261201/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

An original 2D gardening game for the [best gardening game bounty](https://make.fun/bounty/best-gardening-game-20261201-2200) on make.fun. Grow a garden through four seasons in 28 days: plant seeds in four beds, water them with the watering can in your hand, and harvest ripe crops for coins — crops pay a bonus in their favourite season, so every planting is a choice between now and what the season rewards.

## Play

Serve `game/` with any static server (or `node serve.ts`) and open it in a desktop browser. No network requests, no libraries — vanilla JavaScript on canvas, all art drawn in code, all sounds synthesised with WebAudio.

- **1–4** pick a seed (Sunpetal, Sunmelon, Moonberry, Frost Turnip), click a plot to plant it
- **W** picks up the watering can, click a plot to water it
- Click a **ripe crop** to harvest it for coins
- **Space** (or the End Day button) sleeps: crops grow, rain waters every bed for free, the season calendar turns
- **P** pauses, **M** toggles sound, **H** shows help

The season calendar, seed stock, harvest basket and coin purse stay on screen throughout. After 28 days the year ends with a summary and a gardener's grade.

## Layout

- `game/index.html` + `game/src/*.js` — the game, split by job: `config.js` (crops, seasons, tuning), `world.js` (garden rules and the day cycle), `render.js` (all canvas drawing), `input.js` (keyboard and mouse), `audio.js` (WebAudio synth), `shots.js` (deterministic screenshot scenes), `main.js` (loop and screens)
- `main.ts` — hands the game in: copies `game/` and `screenshots/` to `/output` and writes `/output/dossier.json`
- `screenshots/` — real renders of the game, taken in headless Chromium (`?shot=start|play|harvest|end`)
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged

## License

MIT — see [LICENSE](LICENSE).

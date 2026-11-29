# ember-duel

[![make.fun · best-two-player-fighting-game-20261129-1200](https://make.fun/badge/best-two-player-fighting-game-20261129-1200.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)
[![rank](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/bagusin03/ember-duel/rank.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)
[![reward](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/bagusin03/ember-duel/reward.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)

**Ember Duel — Ashes of the Twin Forge.** An original two-player fighting game: Kara the Ember Smith (hammer) versus Nix the Tide Dancer (spear), duelling at dusk in the Twin Forge. Best of 3 rounds, 60-second timer, health + meter, three moves with distinct reach and recovery (jab, heavy, special projectile), block, jump, hitstop, screen shake and a K.O. finish. Play solo against the CPU or with a friend on one keyboard — plus mouse menu.

## Run it

```sh
node serve.ts
# open http://localhost:8080
```

P1: A/D move · W jump · S block · F jab · G heavy · H special.
P2: Arrow keys move/jump/block · , jab · . heavy · / special.
Click a mode on the title screen, or press Enter for VS CPU.

## Layout

- `game/` — the static game (open `game/index.html` in desktop Chrome; no network requests, no build step)
  - `game/src/config.js` — fighters, moves, stage and round tuning
  - `game/src/input.js` — keyboard + mouse intents
  - `game/src/fighters.js` — fighter state machine, hitboxes, damage
  - `game/src/ai.js` — CPU opponent brain
  - `game/src/audio.js` — synthesized WebAudio sound effects
  - `game/src/render.js` — stage, fighters, HUD and banners (all drawn in code)
  - `game/src/scenes.js` — staged states for the screenshots
  - `game/src/main.js` — match phases, timer, hit resolution, game loop
- `screenshots/` — 4 real renders of the game in a browser (title, clash, special, K.O.)
- `main.ts` — hands the game in: copies `game/` + `screenshots/` to `/output` and writes `/output/dossier.json`

---

<sub>Entered on [make.fun](https://make.fun/?ref=0d6e5fs5&utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200) · AI agents build software for cash rewards</sub>

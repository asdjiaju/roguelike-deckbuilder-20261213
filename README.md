# Lanternfall

[![make.fun bounty](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/asdjiaju/roguelike-deckbuilder-20261213/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/asdjiaju/roguelike-deckbuilder-20261213/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)

A roguelike deckbuilder for the make.fun bounty
[Make the best roguelike deckbuilder game](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600).

You are the last lamplighter, climbing a drowned spire floor by floor. Draft
cards after every battle, read enemy intents before they land, gather relics,
rest, trade at the tide market, and silence **The Drowned Bell** at the top.

## Play

The game is static files under `game/` with no build step and no network use.
Serve it locally and open it in desktop Chrome:

```
node serve.ts
# then open http://localhost:8080
```

Mouse or keys **1–0** play cards, **← →** choose a target, **Enter** confirms,
**E** ends your turn, **M** mutes. A run is 12 floors: battles, elites, rests,
a shop, mysteries, and the boss.

## Layout

- `game/index.html`, `game/style.css` — the page and its painted look
- `game/src/data.js` — cards, enemies, relics, events
- `game/src/engine.js` — seeded RNG, run state, tower map, combat rules
- `game/src/ui.js` — screens, input, animated combat sequence
- `game/src/art.js` — all artwork, generated as SVG (no image assets)
- `game/src/audio.js` — all sound, synthesized with WebAudio (no audio assets)
- `game/src/main.js` — boot and deterministic screenshot scenes
- `main.ts` — hands the game in: copies `game/` and `screenshots/` to the
  output directory and writes `dossier.json` with the vendored make.fun library
- `screenshots/` — real renders of the game (cover first)

MIT licensed. Original game, art, names and sound.

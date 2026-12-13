# Emberlight Lake

[![make.fun competition](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/wangwu894289832-source/emberlight-lake/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/wangwu894289832-source/emberlight-lake/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)

An entry in the [make.fun best fishing game competition](https://make.fun/bounty/best-fishing-game-20261213-1200).

An original sunset fishing game for the browser. Cast from a lantern-lit dock,
read the bobber's nibbles, set the hook on the splash, then work the line
tension while the fish surges — ease off in the red, never let it go slack.

## Play

```sh
node serve.ts
```

Then open http://localhost:8080 in a desktop browser. The game also runs
straight from `game/index.html`: it is plain static files, plays offline, and
makes no network requests. All art is drawn in code and all sound is
synthesized with WebAudio.

## Controls

- Mouse move / arrow keys: aim the cast
- Hold mouse or SPACE, release: charge and cast (deep water hides rarer fish)
- Click or SPACE on the bite splash: set the hook
- Hold to reel, release when tension hits red; too much slack loses the fish
- `1` `2` `3`: fishing spots (Sunny Shallows, Reed Bed, Deep Hollow)
- `B`: tackle shop (sell the basket, upgrade rod and bait)
- `L`: catch log · `M`: mute · `Esc`: close panel

A day lasts 180 seconds of light. Sell the basket before dusk or it sells
itself at day end; coins and upgrades carry into the next day.

## Layout

- `game/index.html` — the page
- `game/src/config.js` — species, spots and tackle
- `game/src/render.js` — sky, lake, dock and angler
- `game/src/fish-art.js` — procedural fish art per species
- `game/src/ui.js` — HUD, gauges, catch card, log and shop
- `game/src/audio.js` — synthesized sound effects
- `game/src/shots.js` — deterministic demo states for screenshots
- `game/src/main.js` — game state, input and the cast/hook/reel loop
- `main.ts` — hands the entry in (copies `game/` and `screenshots/`, writes the dossier)
- `screenshots/` — four real renders of the game

## License

MIT — see `LICENSE`.

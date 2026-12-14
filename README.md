# Emberlight Lake — Cartoon Angler · 10 Species + 1 Grumpy Diver · Biting Snapjaw · Drag-You-In Mossback · Cut the Line · Streaks · Codex · Daily Goals · Tackle Shop

[![make.fun competition](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/wangwu894289832-source/emberlight-lake/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/wangwu894289832-source/emberlight-lake/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)

An entry in the [make.fun best fishing game competition](https://make.fun/bounty/best-fishing-game-20261213-1200).

An original sunset fishing game for the browser. Cast from a lantern-lit dock,
read the bobber's nibbles, set the hook on the splash, then work the line
tension while the fish surges — ease off in the red, never let it go slack.
You play a big-headed kid in an orange hoodie and a backwards cap, and the
lake is full of trouble: the Snapjaw Chompfin lands alive and chases you
around the dock snapping, Old Mossback, a giant mossy catfish, can haul
you straight off the dock into the lake — and rarest of all, you might hook
the Grumpy Diver, who climbs onto the dock, shoves his mask up and starts
swinging. All three turn up at random — the scissors are your friend.

- **10 species** from Reed Minnow to Old Mossback, each with its own
  rarity, weight range, price and procedural art
- **3 fishing spots** (Sunny Shallows, Reed Bed, Deep Hollow) with different
  fish tables and bite speeds
- **Tension reeling**: hold to reel, ease off in the red, watch the fish's
  stamina and surges — snap the line or give slack and it is gone
- **Catch streaks**: land fish back to back; from the 3rd in a row each
  catch pays a streak bonus (+$2, +$4, … up to +$12)
- **Grumpy Diver**: a rare bubble-blowing heavyweight who is not a fish at
  all. Land him and he chases you around the dock throwing punches — duck
  three and he cools off, tosses you a $20 tip and dives back in; take one
  on the chin and it costs coins, light and your streak
- **Species codex**: track the 10 species (and the diver) you have landed
- **Daily goals**: earn the day's target ($120 on day 1, rising daily) for a
  25-coin bonus
- **Dusk bite**: in the last 45 seconds of light fish strike faster and
  rarer species bite more often
- **Tackle shop**: sell the basket, upgrade through 4 rods and 3 baits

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
- `X` or the ✂ CUT LINE button while reeling: snip the line, lose the fish
  and $5 for a new lure — cheap insurance against the danger fish
- Snapjaw on the dock: SPACE / click to dodge its lunges, three dodges to
  land it, one bite costs coins and light
- Grumpy Diver on the dock: SPACE / click to duck his punches, three ducks
  earn a $20 tip, one punch costs coins, light and the streak. Cutting the
  line while he is still in the water earns a thumbs-up instead
- Old Mossback: watch the DRAG meter — holding on feeds it, easing off lets
  you claw back; fill it and you go swimming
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

# Emberlight Lake — 15 Painted Fish · Real Fight Runs & Escapes · Cartoon Angler · Chum System (打窝) · Alien Spy Sold to the Government · Mermaid's Deal · Biting Snapjaw · Drag-You-In Mossback · Grumpy Diver · Cut the Line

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
swinging. Rarer still: an Alien Spy doing recon in a trench coat (the
government pays $320–$480 for him) and the Mermaid of Emberlight, who
offers you a deal. Scatter chum to pull rich fish into your swim — the
scissors are your friend.

- **15 fish species** from Reed Minnow to Old Mossback — Ember Bluegill,
  Opal Tench, Velvet Pike, Glass Ghostfish and the five-star Starfall
  Arowana included — each with its own rarity, weight range, price and
  painted storybook sprite, plus 3 wonder catches (18 codex entries)
- **Real fight runs**: a hooked fish swims as a body with velocity — it
  darts sideways, bolts away from the dock on its surges, leaps and churns
  a wake, and the line follows its mouth. Reeling pulls it in, easing off
  lets it take line back: a genuine tug-of-war over the distance meter
- **Landing is earned, never guaranteed**: every surge rolls the fish's
  escape chance (1% for a minnow up to 8.5% for five-star fish and Old
  Mossback, doubled if you red-line the tension or let it go slack, halved
  once the fish is tired). Skilled play lands ~90%+ of common fish, ~60%
  of arowana, and about a third of Mossbacks — the rest shake the hook
- **Chum system (打窝)**: buy groundbait in the shop and scatter it with
  `G`. Cornmeal Cloud ($8, bites +35%, rare fish ×1.5, 45s), Shrimp
  Feast ($20, +60%, ×2.2, 60s) or Golden Roe ($45, +90%, rare ×3.2 and
  epics ×5, 75s). Sell fish to buy chum, chum pulls richer fish — if
  the swim pays for the bag
- **Alien Spy**: the rarest hook in the lake (~0.2–0.8% by spot). Land
  him and choose: sell him to the government for $320–$480 (a black
  helicopter winches him away) or let him beam up owing you one
- **Mermaid's deal**: release her and it is a coin flip — she steals a
  fish from your basket, or pities you and gifts a good one. Or let
  her hunt for you: a random fish into your basket every ~14 seconds
  until dusk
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
- **Species codex**: track all 18 entries you have landed, wonder catches included
- **Daily goals**: earn the day's target ($120 on day 1, rising daily) for a
  25-coin bonus
- **Dusk bite**: in the last 45 seconds of light fish strike faster and
  rarer species bite more often
- **Tackle shop**: sell the basket, buy chum, upgrade through 4 rods and 3 baits

## Play

```sh
node serve.ts
```

Then open http://localhost:8080 in a desktop browser. The game also runs
straight from `game/index.html`: it is plain static files, plays offline, and
makes no network requests. The lake and UI are drawn in code; the four
characters (angler, alien spy, mermaid, diver) and all 15 fish are painted
storybook sprites in `game/assets/`, with code-drawn fallbacks. All sound is synthesized with
WebAudio.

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
- `G`: throw the selected chum (打窝) · `C`: cycle chum tier
- Alien Spy on the dock: `1` sell him to the government, `2` let him go
- Mermaid at the dock: `1` release her (coin flip), `2` she hunts for you
- `1` `2` `3`: fishing spots (Sunny Shallows, Reed Bed, Deep Hollow)
- `B`: tackle shop (sell the basket, upgrade rod and bait)
- `L`: catch log · `M`: mute · `Esc`: close panel

A day lasts 180 seconds of light. Sell the basket before dusk or it sells
itself at day end; coins and upgrades carry into the next day.

## Layout

- `game/index.html` — the page
- `game/src/config.js` — species, spots and tackle
- `game/src/render.js` — sky, lake, dock and characters
- `game/src/sprites.js` — painted character sprites (`game/assets/*.webp`)
- `game/src/fish-art.js` — procedural fish art per species
- `game/src/ui.js` — HUD, gauges, catch card, log and shop
- `game/src/audio.js` — synthesized sound effects
- `game/src/shots.js` — deterministic demo states for screenshots
- `game/src/main.js` — game state, input and the cast/hook/reel loop
- `main.ts` — hands the entry in (copies `game/` and `screenshots/`, writes the dossier)
- `screenshots/` — four real renders of the game

## License

MIT — see `LICENSE`.

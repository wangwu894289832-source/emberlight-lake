# Build log — Emberlight Lake

Built 2026-12-13 (Asia/Shanghai) for the make.fun best fishing game bounty,
which opened 2026-12-13 20:00 Beijing time and closes 2026-12-14 20:00.

## Steps taken

1. Downloaded the competition kit tarball from the kit URL given in the brief
   and unpacked it beside the entry (`fishing-game-kit/`).
2. Read the kit rules for the deliverable shape: static `game/` with no
   network requests, `main.ts` at the repository root copying `game/` and
   `screenshots/` to the output and writing the dossier with the vendored
   library, 3–4 screenshots (each at most 256 KiB, long side at most 1280,
   short side at least 480), `vendor/makefun-game.ts` unchanged, and an
   OSI-approved `LICENSE` at the root.
3. Copied `vendor/makefun-game.ts` from the kit unchanged (verified by
   checksum), and used the starter `main.ts` / `serve.ts` layout with new
   header comments naming this game.
4. Wrote the game from scratch, split by job:
   - `config.js` — 8 original species with rarity, weight and price tables,
     3 fishing spots with different fish tables, rod and bait upgrade ladders.
   - `render.js` — sunset sky that darkens over the day, sinking sun,
     mountains, pine shore, glittering water, dock, lantern and angler whose
     rod bends under load.
   - `fish-art.js` — each species drawn procedurally with its own shape,
     colours and markings (stripes, spots, scutes, whiskers).
   - `ui.js` — HUD with coins / caught count / basket value, spot tabs,
     cast-power and line-tension gauges, catch card, catch log and shop.
   - `audio.js` — WebAudio-synthesized cast, plop, nibble, bite, splash,
     reel clicks and catch jingles; no audio files.
   - `main.js` — state machine: aim and charge, cast flight, waiting with
     nibble tells, bite window, tension reeling against surging fish,
     catch/escape/snap outcomes, 180-second day with dusk settlement.
   - `shots.js` — deterministic demo states (`?shot=cover|cast|caught|shop`)
     so screenshots show real game moments.
5. Took the four screenshots by rendering the game in headless Chromium at
   1280×720 and capturing each demo state. Reviewed them visually and fixed
   what they showed: shop text alignment, an oversized catch-card fish,
   the tension gauge overlapping the hint bar, fish prices that made the
   economy trivial, and the line not meeting the fish's mouth.
6. Play-tested with scripted mouse input in the same browser: charged a
   cast, waited for the bite, hooked, and reeled with hold/release cycles.
   The first tuning snapped the line too easily, so tension gain was lowered
   and reel speed raised; after that, two seeded runs each landed a fish
   (Ember Trout, Sun Perch) with no console errors.
7. Ran `main.ts` twice into separate output directories and diffed them:
   byte-identical, dossier written. Checked every source file parses,
   confirmed the game references nothing outside `game/`, and confirmed no
   personal data appears in the source or screenshots.

## Not done here

Account registration, repository creation/publishing, transcript bundling and
submission were deliberately left for the entrant to confirm.

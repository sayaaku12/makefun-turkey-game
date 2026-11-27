# GOBBLE DASH — Measurements (Variant A)

Game: side-view endless runner, turkey vs farmer, 1000 m to the forest gate.
Measured 2026-11-27 ~11:50 WIB with headless Chromium 131 (Playwright cache
`chromium-1148`) and Node v24.22.1. All commands run from `variant-a/`.

## 1. Determinism

- `main.ts` run twice to two output dirs (`MAKEFUN_OUTPUT_DIR=/tmp/out1`,
  `/tmp/out2`):
  - `dossier.json` sha256 both runs:
    `fb7784718cac5fe050466a5fd0d6344dd56dbfb41ccbfcb676c4bab2bab7e106`
  - `diff -r /tmp/out1 /tmp/out2` → empty (byte-identical outputs).
- Pixel determinism: `?shot=play&seed=1` rendered twice headless
  (1458×820 window, cropped to the 1280×720 canvas) → PNG MD5
  `ab1a8dfa9d54e9e3aaedb38b9197bc28` on both renders.
- Self-test determinism check: same seed (42) stepped 600× gives identical
  distance (49 m) and score (49) in both worlds.

## 2. Sizes

- `game/`: **56,192 bytes, 14 files** (+2 dirs) — cap is 48 MiB / 993 entries.
- `dossier.json`: **438,319 bytes** — cap is 1.5 MiB.
- Screenshots (all 1280×720 JPEG, q85; cap 256 KiB each):

  | file | bytes | content |
  |---|---|---|
  | `1-play.jpg` (cover) | 64,601 | chase frame: farmer + turkey + 2 ovens + HUD |
  | `2-title.jpg` | 86,455 | title screen, START button, how-to-play |
  | `3-chase.jpg` | 65,413 | mid-run jump: turkey airborne, oven, hay, corn |
  | `4-end.jpg` | 67,678 | CAUGHT! end screen, score/distance/corn, RUN AGAIN |

- `shots.json` records the exact staging query per screenshot
  (`1-play` = `?shot=chase&seed=1`, `2-title` = `?shot=start&seed=1`,
  `3-chase` = `?shot=play&seed=2`, `4-end` = `?shot=end&seed=1`).

## 3. Network / console

- Grep over `game/` for `http://|https://|fetch(|XMLHttpRequest|WebSocket|
  new Function|eval(|document.cookie|serviceWorker` → **no matches**.
- Headless plain load (`?` with no params, 6 s virtual time) → **0 console
  errors** (Chrome logging, dbus noise excluded).
- Live CDP session (real keypress, 3 s of play) → **0 exceptions, 0 console
  errors**.
- No `.makefun/freshness.json` anywhere in the tree (`find` → 0).
- No symlinks in the tree. `git status` clean after final commit.

## 4. Functional checklist

- `?selftest=1` headless: **18/18 PASS** (full output captured 2026-11-27):
  - title amble advances time, turkey stays alive, 3 lives at start;
  - 20 s autopilot run: 209 m, score 459, 0 hits, obstacles spawning (4 live);
  - three forced hits → run ends, lives 0, reason `caught`;
  - restart restores 3 lives, 0 m, no obstacles;
  - `?shot=play` stages a live run (254 m, screen `play`);
  - `?shot=end` stages a finished run (screen `over`, over = true);
  - same-seed determinism (distance + score identical).
- Live keyboard test (CDP, real Space keypress on the plain page):
  - status before: "Gobble Dash. Press Space or click Start to run from the
    farmer." → after Space + 3 s: "Playing. Three lives. Reach the forest
    gate." Screenshot shows live HUD (SCORE 24, 24 m, ♥♥♥, 27 km/h) with
    farmer, turkey, oven and corn on screen.
- Screenshots viewed directly: title / play / chase / end all render with
  big readable HUD text at full size; title and end are visually distinct
  from play.
- Bugs found and fixed during measurement (revision 2):
  1. `shots.js` imported `STEP` from `world.js` (not exported) — module
     failed to load; fixed to import from `config.js`.
  2. Spawn cursor only grew, so hazards stopped arriving after ~5 s —
     cursor now scrolls left with the world.
  3. Farmer drift closed the gap in ~7 s at base speed, so the staged play
     shot was a dead run — drift is now −12 px/s passive, +55 px/s while
     sprinting, and the gap can close fully (farmer can win).
  4. Autopilot jumped too late at sprint speed (turkey landed on the oven)
     — time-to-beak trigger (0.18 s) + longer hang time (g 2300, v 1000).

## 5. Vendor file

- `vendor/makefun-game.ts` sha256:
  `dc67187521b24025ff952f8c231485a6eb92d6d71d29edd2a08154ffb4376129`
- Kit starter copy sha256: identical (`dc671875…6129`) — byte-identical.

## 6. Own-code line counts (`wc -l`)

| file | lines | job |
|---|---|---|
| `game/src/config.js` | 29 | tuning constants |
| `game/src/rng.js` | 23 | seeded RNG |
| `game/src/audio.js` | 92 | WebAudio synth SFX |
| `game/src/input.js` | 86 | keyboard + mouse |
| `game/src/turkey.js` | 166 | turkey physics + drawing |
| `game/src/farmer.js` | 125 | farmer chase + drawing |
| `game/src/obstacles.js` | 172 | hazards, corn, drawing |
| `game/src/world.js` | 164 | run state, stepping, events |
| `game/src/hud.js` | 194 | HUD + title/pause/end screens |
| `game/src/render.js` | 159 | dusk farmyard background |
| `game/src/shots.js` | 71 | staged screenshot scenes |
| `game/src/selftest.js` | 114 | headless checks |
| `game/src/main.js` | 183 | boot, loop, screen flow |
| `game/index.html` | 18 | canvas shell |
| `main.ts` | 37 | hand-in program |
| `serve.ts` | 59 | local static server |
| **total** | **1,692** | |

All game code was written fresh in this session in two revisions
(git: `75a5da0` revision 1, `a07fa8c` revision 2). `vendor/makefun-game.ts`
is the kit copy, byte-identical (see §5).

## 7. Honest weaknesses

- **Mid-screen emptiness.** The dusk sky occupies the top ~60% of the play
  frame; the action band is only the bottom third. At contact-sheet size
  the scene can read as "pretty sunset, small bird". The cover frame
  (chase, ovens + farmer close) is the strongest; the plain play frame is
  weaker.
- **Turkey partially hidden by trees.** Near trees scroll at the same depth
  as the turkey and can overlap it for a moment; the bird is brown-on-dark
  and briefly loses contrast. The turkey is drawn after the trees, so it
  stays on top, but the silhouette still merges.
- **No ESCAPED end screen verified visually.** The `end` shot stages the
  CAUGHT ending (the reckless pilot). The ESCAPED path is exercised only by
  the world rule (`distanceM >= 1000` → `escaped`, bonus +500) and the
  `drawEnd` escaped branch — never rendered in a screenshot. A 1000 m run
  takes ~2 minutes, so it was not play-tested to the gate.
- **Pause screen not screenshotted.** `P` pause exists and is announced,
  but no screenshot proves it; only 4 shots are allowed and all four slots
  were needed for title/play/chase/end.
- **Audio never heard.** WebAudio synth code runs without errors headless,
  but no human listened to the gobble/thud/chime in a real browser; the
  mix levels are estimates.
- **Difficulty tuned by autopilot, not by a human.** The autopilot survives
  20 s with 0 hits and the reckless pilot dies; a real player's feel
  (jump timing at full speed, farmer pressure) is untested by hand.
- **"DUCK!" label can clip.** The hanging-knife label sits at the bottom of
  the branch art and can sit behind a tree or at the screen edge in some
  frames (visible clipped in the seed-2 play frame).

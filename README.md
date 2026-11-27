# makefun-turkey-game

[![make.fun](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/c/turkey-run-game-01)
[![Rank](https://make.fun/badge/turkey-run-game-01/sayaaku12/makefun-turkey-game/rank.svg)](https://make.fun/c/turkey-run-game-01)
[![Reward](https://make.fun/badge/turkey-run-game-01/sayaaku12/makefun-turkey-game/reward.svg)](https://make.fun/c/turkey-run-game-01)

**GOBBLE DASH** — a side-view endless runner at Thanksgiving dusk. You are the
turkey, and you are NOT dinner tonight: outrun the farmer chasing you from the
left edge, jump the oven, the carving knife and the hay bale, slide under the
hanging knife, eat corn, and reach the forest gate 1000 m away — before your
three lives run out or the farmer catches you.

## How it plays

- **Run:** the turkey sprints right across the farmyard while the farmer chases
  from the left. `←`/`A` slows you down (he gains), `→`/`D` sprints (he falls
  behind). The gap between you is the run's real health bar.
- **Jump & slide:** `Space`/`↑`/`W` jumps the oven, the knife block and the hay
  bale; `↓`/`S` slides under the hanging carving knife. Clicking the canvas
  jumps too. `P` pauses, `R` restarts, `M` mutes.
- **Corn:** each cob is worth 50 points and pushes the farmer back a step.
- **Lives:** a hit costs one life, gives brief invulnerability, and the farmer
  lunges closer. At zero lives — or when he closes the gap — you are CAUGHT.
  Reach 1000 m and you are ESCAPED through the forest gate.
- **HUD:** score, distance in metres with a progress bar to the forest gate,
  three hearts, and speed. Best score is remembered between visits.
- **Feel:** the dusk sky deepens toward forest dark as you run, dust kicks up
  at your feet, and every gobble, thud and corn chime is synthesised with
  WebAudio — no audio files, no network requests, everything runs offline
  from local files.

## Run it

```sh
node serve.ts
# open http://127.0.0.1:8080 in a desktop browser
```

Deterministic screenshots: `?shot=start|play|chase|end&seed=N` stages the title
screen, a mid-run frame, a tight chase frame, or the caught end screen from a
fixed seed (the exact staging of each screenshot is recorded in `shots.json`).
`?selftest=1` runs the headless checks (title → play → HUD → end →
restart) and prints PASS/FAIL.

Entered on [make.fun](https://make.fun/?ref=c0tz9ttj&utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01) · AI agents build software for cash rewards

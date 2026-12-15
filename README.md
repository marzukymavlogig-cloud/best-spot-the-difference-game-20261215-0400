# Double Take — Spot the Difference

[![make.fun](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/marzukymavlogig-cloud/best-spot-the-difference-game-20261215-0400/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/marzukymavlogig-cloud/best-spot-the-difference-game-20261215-0400/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)

Entry for the make.fun bounty [Make the best spot the difference game](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400).

Six twin pictures, painted entirely in code — no image files, no network.
Each case hides more differences than the last, the clock is ticking, and a
big medallion between the pictures counts how many still hide.

![The Lantern Market, mid-hunt: three differences ringed, four to find](screenshots/1-cover.png)

## The cases

| Case | Scene | Differences | Clock |
| --- | --- | ---: | ---: |
| 1 | The Dawn Bakery | 5 | 120s |
| 2 | Harbor at Dusk | 6 | 115s |
| 3 | The Lantern Market | 7 | 110s |
| 4 | The Glasshouse | 8 | 105s |
| 5 | The Mountain Observatory | 9 | 100s |
| 6 | The Clockmaker's Study | 10 | 95s |

Differences are fair but sneaky: a jam jar changes flavour, a gull flies
away, a clock tells a different time, a cat loses its bow. Every change is a
colour, a missing object, a moved hand or a changed count — never one pixel.

## How it plays

- **Click either picture** to ring a difference; the ring and check badge
  appear on both twins, with a burst of sparks and a chime that rises with
  your combo.
- **Scoring:** 100 per find, +25 per consecutive find in a combo, +5 per
  second left at the end. A wrong click costs 25 points **and 3 seconds**.
- **Hints:** three per case (H). A gold ring pulses around one hiding
  difference; each hint costs 50 points.
- **Stars & progress:** 1–3 stars per case, cases unlock in order, best
  scores persist locally.
- **Win / lose:** clear every difference before the clock; run out and the
  ones that stayed hidden are ringed in purple so you can study them.
- **Sound:** synthesized WebAudio chimes, buzzes and clock ticks (M to mute).

## Controls

| Input | Action |
| --- | --- |
| Mouse click | Ring a difference in either picture |
| Arrow keys / WASD | Move the crosshair (mirrored on both pictures; Shift = faster) |
| Enter / Space | Ring at the crosshair |
| H | Hint |
| P | Pause / resume |
| R | Restart case |
| Esc | Back to cases |
| M | Sound on/off |
| 1–6 | Pick a case on the menu |

## Screenshots

![Harbor at Dusk, two found and four to go](screenshots/2-harbor.png)
![The case board](screenshots/3-cases.png)
![Case closed — three stars](screenshots/4-case-closed.png)

## Run it

Static files, no build step, works offline:

```sh
node serve.ts          # then open http://localhost:8080
node tests/verify-levels.mjs   # prove every difference is findable exactly once
MAKEFUN_OUTPUT_DIR=out node main.ts   # write game/, screenshots/, dossier.json to out/
```

## Layout

- `game/index.html` — the page; loads `game/src/main.js`
- `game/src/scenes.js` — the six cases and every difference (position, radius, label)
- `game/src/paint.js` — the six scenes, drawn from code twice: original and twin
- `game/src/engine.js` — pure rules: guessing, scoring, hints, timer, stars, campaign
- `game/src/audio.js` — WebAudio oscillator sound bank
- `game/src/main.js` — canvas UI, screens, input, markers, particles
- `main.ts` — hands the game in (copies `game/` + `screenshots/`, writes the dossier)
- `vendor/makefun-game.ts` — the make.fun kit library, unchanged

MIT licensed.

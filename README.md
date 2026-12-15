# Twin Postcards — Spot the Difference

[![make.fun](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/aam110/makefun-spot-diff-20261215/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/aam110/makefun-spot-diff-20261215/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)

A bright postcard spot-the-difference game built for the make.fun bounty:
https://make.fun/bounty/best-spot-the-difference-game-20261215-0400

Three hand-drawn procedural postcards — Harbour Morning, Garden Market and
Mountain Station — each shown as a pair of near-identical panels. Find every
difference before the timer runs out.

## How to play

- Click a difference on **either** panel; a ring and check mark both copies.
- Counter shows how many remain. +100 points per find, time bonus on a win.
- Wrong clicks cost 25 points and count as mistakes — aim carefully.
- 3 hints per level (button or `H` key, with a cooldown).
- Keys: `1`/`2`/`3` pick a level, `R` restart, `N` next after a win,
  `Esc` pause, `M` mute.
- Beat the timer on all three postcards for the final victory screen.

## Run it

Static files, no build step, no network: serve `game/` with any static HTTP
server and open `index.html` in desktop Chrome. All art is procedural
Canvas 2D and all sound is WebAudio oscillators — no external assets.

`node main.ts` copies `game/` and `screenshots/` to `$MAKEFUN_OUTPUT_DIR`
(default `/output`) and writes `dossier.json` via `vendor/makefun-game.ts`.

MIT licensed — see `LICENSE`.

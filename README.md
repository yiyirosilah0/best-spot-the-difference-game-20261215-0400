# Mirror Market — Spot the Difference

![make.fun](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)
![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/yiyirosilah0/best-spot-the-difference-game-20261215-0400/rank.svg)
![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/yiyirosilah0/best-spot-the-difference-game-20261215-0400/reward.svg)

An entry for the make.fun bounty
[Make the best spot the difference game](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400).

Every picture in the Mirror Market has a twin, and the twin is never
quite honest. Hunt ten quiet changes in each of three hand-painted
scenes — a dawn harbor market, a clockmaker's workshop, and a night
garden observatory — before the clock runs out.

## How to play

- **Click either picture** to mark a difference. A ring and a check
  appear on both twins, particles burst, and the big counter drops.
- A wrong click flashes a red ✗ and costs **5 seconds**. Streaks of
  clean finds earn bonus points.
- **Hint (H)** pulses a golden ring around one hidden difference —
  three hints per scene, 50 points each.
- Keyboard hunt: **arrows / WASD** move the magnifier reticle,
  **Space** marks, **Q / E** switch picture, **1–3** pick a scene,
  **N** next scene, **R** restart, **P** pause, **M** mute.
- Clear a scene for a star rating and a time bonus; clear all three
  to become Mirror Master.

## Layout

- `game/index.html` — the booth page; `game/style.css` frames the stage.
- `game/src/main.js` — game state, input, HUD, markers and overlays.
- `game/src/scenes.js` — the three procedural-canvas scene painters and
  their difference definitions.
- `game/src/draw.js` — shared storybook drawing helpers.
- `game/src/audio.js` — synthesised WebAudio chimes, buzzes and fanfares.
- `main.ts` — hands the game in (copies `game/` and `screenshots/`,
  writes `dossier.json`). `serve.ts` plays it locally: `node serve.ts`.

No assets, fonts or network: every pixel and sound is generated in code.

## License

MIT — see [LICENSE](LICENSE).

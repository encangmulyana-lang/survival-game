[![make.fun](https://make.fun/badge/best-survival-game-20261130-2200.svg)](https://make.fun/bounty/best-survival-game-20261130-2200)
[![rank](https://make.fun/badge/best-survival-game-20261130-2200/encangmulyana-lang/survival-game/rank.svg)](https://make.fun/bounty/best-survival-game-20261130-2200/leaderboard)
[![reward](https://make.fun/badge/best-survival-game-20261130-2200/encangmulyana-lang/survival-game/reward.svg)](https://make.fun/bounty/best-survival-game-20261130-2200)

# Emberwild — Survive the Ashen Vale

A complete top-down survival game for the make.fun best-survival-game bounty, written in TypeScript-free ES modules on a 2D canvas — no libraries, no network, all art and sound made in code.

You are a wanderer with a lantern in the Ashen Vale. By day you gather wood, stone and berries; before dark you build a campfire, raise palisades and light a torch. At night wolves hunt — fire and walls keep them at bay. Hunger drains, berries and cooked meat restore it, and every dawn the vale regrows what you took.

## How to play

- **WASD / arrows** — move · **Mouse** — click to gather and to swing your axe
- **E** (hold) — gather a nearby tree, rock or berry bush
- **Q** — eat the best food you carry · **F** — cook raw meat at a campfire
- **C / B** — craft & build (1 campfire, 2 palisade, 3 torch) · **1–6** — select inventory
- **P** — pause · **M** — sound on/off · **R** — try again after game over

## The loop

Gather → craft → survive the night → wake at dawn and do it better. Wolves grow bolder each night; a campfire's light scares them, its warmth heals you, and it turns raw meat into a real meal.

## Run it

```sh
node serve.ts        # then open http://localhost:8080
```

## Hand-in

`main.ts` copies `game/` and `screenshots/` to `/output` and writes `dossier.json` with the vendored make.fun library (`vendor/makefun-game.ts`).

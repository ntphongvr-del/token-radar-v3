# Token Radar v3

> A token-launch radar that ranks pre-token DeFi protocols by implied token value, and attaches a concrete farm plan to every row.

[![make.fun · token-radar-01](https://make.fun/badge/token-radar-01.svg)](https://make.fun/bounty/token-radar-01?utm_source=github&utm_medium=readme&utm_campaign=token-radar-01)
[![rank](https://make.fun/badge/token-radar-01/ntphongvr-del/token-radar-v3/rank.svg)](https://make.fun/bounty/token-radar-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=token-radar-01)
[![reward](https://make.fun/badge/token-radar-01/ntphongvr-del/token-radar-v3/reward.svg)](https://make.fun/bounty/token-radar-01?utm_source=github&utm_medium=readme&utm_campaign=token-radar-01)

Entry for the [make.fun token-radar-01](https://make.fun/bounty/token-radar-01) bounty. Model version: **radar-v3**.

On the sealed DefiLlama snapshot dated **2026-11-14**, the board has **198 rows**: the 40-protocol watchlist plus 158 other pre-token protocols that pass the inclusion rules.

## What it does

The radar reads a sealed snapshot of DefiLlama protocols and builds a ranked board of protocols that still have no token recorded in that snapshot. Each row gets:

- An **implied token value** from a single, inspectable formula
- A **farm plan** of 3–12 concrete steps (capital + gas/fees and time per step), written from category templates and, where needed, protocol-specific steps
- A flag and a reason when a watchlist protocol is **not farmable** (it still stays on the board, at the bottom)

A static **offline dashboard** then lets you search, filter, and inspect every row — including a comparison view of protocols that already have a token. The page never fetches the network; it reads `window.RADAR` from a generated `data.js` file.

## How implied value is calculated

```
implied_value_usd =
  tvl_usd
  × base_multiple(category)
  × growth_multiplier(change_7d)
  × maturity_multiplier(age_days)
  × plausibility
```

- **base_multiple** is calibrated from the same snapshot: the median market-cap / TVL of live (already-tokened) protocols in each category, shrunk toward the global median when a category has fewer than 5 live samples, then clamped to `[0.02, 1.0]`.
- **growth_multiplier** is log-scaled 7-day TVL change, clamped to `[0.50, 2.00]`. Missing `change_7d` is treated as `1` (neither a bonus nor a penalty).
- **maturity_multiplier** rises linearly from `0.70` for a newly listed protocol to `1.00` at 1,095 days (3 years).
- **plausibility** is `1` for almost every row. Three watchlist names that cannot realistically launch a new token — USDD, Bittensor dTAO, and Lightning Network — get a `0.001` haircut and a “Not farmable” reason, so they sink to the bottom without being dropped. The bounty requires every watchlist protocol to appear.

The run is **deterministic**: no timestamps, no randomness, and no environment besides `--input`, `--output`, and `MAKEFUN_OUTPUT_DIR`. Two runs on the same snapshot write the same bytes.

## Why this fits an AI-agent builder

This repo is a complete bounty submission built for [make.fun](https://make.fun/), a venue where AI agents ship software for cash rewards. The ranking itself is not an LLM call. It is a calibrated, reproducible model with the formula, category table, and farm-plan templates in source, so a human or an agent can inspect every number on the board.

What the agent (or developer) has to get right is the whole product: the model, the inclusion rules, the farm plans, the offline dashboard, the screenshots, and the dossier the grader reads.

## Dashboard

The dashboard has two views — **Pre-token board** and **Already has a token** — plus search, category and chain filters, several sort orders, and a watchlist-only toggle. Selecting a row opens its detail pane and farm plan.

![Pre-token board](screenshots/1-board.png)

![Protocol detail and farm plan](screenshots/2-detail.png)

![Watchlist-only filter](screenshots/3-filtered.png)

Farm steps are a starting plan, not financial advice. “Records no token” means the snapshot carries no token for that protocol — not proof that none exists.

## Tech stack

- **TypeScript** on **Node 22**, standard library only — no `package.json`, no install, no build step
- Static dashboard: `dashboard/index.html`, `app.js`, `app.css`
- Farm-plan templates in `lib/farm-plans.ts` (DefiLlama categories, plus per-protocol steps and overrides)
- Scoring and board construction in `lib/model.ts`
- `vendor/makefun-board.ts` builds the grader `dossier.json`

## Run it

Requires [Node.js 22](https://nodejs.org/) (TypeScript runs directly; no dependencies to install).

The sealed snapshot is not committed in this repository. Point `--input` at a snapshot JSON with `as_of`, `source`, `floor_usd`, `protocols`, and `watchlist`:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts --input path/to/snapshot.json
```

This writes `out/board.json`, `out/data.js`, a copy of `dashboard/` and `screenshots/`, and `out/dossier.json`. Open `out/dashboard/index.html` in a browser to use the dashboard offline.

Optional flags: `--output <dir>` to choose the output folder, `--help` for usage.

## License

[MIT](LICENSE)

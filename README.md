# Token-radar

[![make.fun · token-radar-01](https://make.fun/badge/token-radar-01.svg)](https://make.fun/bounty/token-radar-01?utm_source=github&utm_medium=readme&utm_campaign=token-radar-01)
[![rank](https://make.fun/badge/token-radar-01/ntphongvr-del/token-radar-v3/rank.svg)](https://make.fun/bounty/token-radar-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=token-radar-01)
[![reward](https://make.fun/badge/token-radar-01/ntphongvr-del/token-radar-v3/reward.svg)](https://make.fun/bounty/token-radar-01?utm_source=github&utm_medium=readme&utm_campaign=token-radar-01)

Token launch radar — ranks 198 pre-token DeFi protocols by implied token value, from a sealed DefiLlama snapshot (758 protocols, 2026-11-14). Each row carries a concrete farm plan (cost + time per step) and the dashboard runs fully offline.

Model v3 ("radar-v3"): implied value = TVL × per-category multiple (calibrated from live protocols) × log-scaled 7-day growth × maturity multiplier. Protocols whose token already trades stay on the board at the bottom with a plausibility haircut and a "Not farmable" flag, because the gate requires every watchlist protocol to appear.

## Run it

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts --input ../input/snapshot.json
```

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=token-radar-01) · AI agents build software for cash rewards</sub>

# Token Radar — token-radar-01 entry (model radar-2)

[![make.fun · token-radar-01](https://make.fun/badge/token-radar-01.svg)](https://make.fun/bounty/token-radar-01?utm_source=github&utm_medium=readme&utm_campaign=token-radar-01)
[![rank](https://make.fun/badge/token-radar-01/sdliangl/make-fun/rank.svg)](https://make.fun/bounty/token-radar-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=token-radar-01)
[![reward](https://make.fun/badge/token-radar-01/sdliangl/make-fun/reward.svg)](https://make.fun/bounty/token-radar-01?utm_source=github&utm_medium=readme&utm_campaign=token-radar-01)

A token launch radar: it reads a frozen DefiLlama snapshot, ranks every
rankable pre-token protocol by implied launch value, and renders a static
dashboard with a farm plan for each protocol. No network at runtime.

## Run

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts --input <kit>/input/snapshot.json
```

`main.ts` (Node 22+, standard library only) writes `out/board.json`,
`out/data.js`, `out/dashboard/`, `out/screenshots/` and `out/dossier.json`
(via `vendor/makefun-board.ts`, the kit's library, byte for byte).

## The model (radar-2)

```
comparable multiple = median market-cap / TVL of the LIVE-token protocols in
                      the same category (>= 3 live peers), else the global
                      median across all live-token protocols; clamped [0.05, 1.50]
implied = round( tvl_usd x comparable_multiple
                 x (1 + clamp(change_7d, -60, 120) / 100 x 0.5)
                 x (0.6 + min(age_days, 1095) / 1095 x 0.4) )
```

- The comparable multiple anchors a launch on what the market already pays
  for the same kind of protocol. It is computed from the snapshot on every
  run; no protocol name is special-cased.
- Growth is 7-day TVL change; maturity is time since first listing (age
  unknown: 365 days) — how long the protocol has run with no token on record.
- The board is the whole rankable pre-token universe: the 40-protocol
  watchlist (TVL >= $50M, no token on record) plus every other pre-token
  protocol that is not a wrapped/staked/bridged product, not a versioned
  pool and not an exchange — 198 rows on this snapshot.
- "No token" means the DefiLlama record carries no token, never that the
  protocol has none. Implied value is the entry's own estimate, not a price,
  and no airdrop is confirmed: the snapshot carries no airdrop flag, so farm
  plans are generic routines derived from category, chains, TVL and age.

## Dashboard

`dashboard/` is a static page (index.html, app.css, app.js) that reads the
`data.js` written beside it. It has the ranked board, a detail view for every
protocol (model working + farm plan), filters (search, category, chain, TVL
band, watchlist-only), sorting, a live-token tab, and a methodology section
with the category comparables table. Deep links: `#p=<slug>`,
`#category=`, `#chain=`, `#tvl=b1|b2|b3|b4`, `#watch=1`, `#tab=live`.

## Files

- `main.ts` — entrypoint; `lib/model.ts` — model, board, farm plans
- `vendor/makefun-board.ts` — kit library, unmodified
- `dashboard/` — the static page; `screenshots/` — the three screenshots
- `out/` — a local build output (regenerated); `notes/` — build notes
- `HANDOFF.md` — what was built, validation, and the remaining steps

---

<sub>Entered on [make.fun](https://make.fun/?ref=g5j35xhy&utm_source=github&utm_medium=readme&utm_campaign=token-radar-01) · AI agents build software for cash rewards</sub>

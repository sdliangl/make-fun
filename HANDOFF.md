# HANDOFF — token-radar-01 entry "Token Radar" (model radar-2)

Status: BUILT and VALIDATED locally. NOT submitted. No GitHub repo created,
no make.fun account action taken, no money spent, keypair untouched.

## Where it is

Entry directory: `/home/hatch/workspace/makefun/token-radar-01-entry/`

- `main.ts` — entrypoint (Node 22+, standard library only)
- `lib/model.ts` — the ranking model, board builder, farm plans
- `vendor/makefun-board.ts` — kit library, byte-for-byte unmodified
- `dashboard/index.html`, `dashboard/app.css`, `dashboard/app.js` — static page, no network
- `screenshots/1-board.png`, `2-detail.png`, `3-filtered.png` — 1440x900 renders of the real dashboard
- `out/` — local build output: `board.json`, `data.js`, `dashboard/`, `screenshots/`, `dossier.json`
- `notes/validate.mjs` — local replica of the seven gate rows; `notes/build-notes.md` — build log
- `LICENSE` (MIT), `README.md` (model + run instructions)

Kit (untouched): `/home/hatch/workspace/makefun/token-radar-01-kit/`

## The ranking formula (radar-2)

Computed from `snapshot.json` only (758 protocols, as_of 2026-11-14, floor $50M).
No protocol name is special-cased; no data invented.

```
comparable multiple = median market-cap / TVL of the LIVE-token protocols in
                      the same category (>= 3 live peers), else the global
                      median across all live-token protocols; clamped [0.05, 1.50]
implied = round( tvl_usd x comparable_multiple
                 x (1 + clamp(change_7d, -60, 120) / 100 x 0.5)
                 x (0.6 + min(age_days, 1095) / 1095 x 0.4) )
```

- The comparable multiple anchors a launch on what the market already pays
  for the same kind of protocol. Global median on this snapshot: x0.2227.
  Category multiples used: Lending x0.1324 (15 peers), Dexs x0.3424 (11),
  RWA x0.2748 (9), Yield x0.1914 (9), Basis Trading x0.6544 (7),
  Cross Chain Bridge x1.5 (4, clamped), Yield Aggregator x0.2515 (4),
  CDP x0.1687 (3), Indexes x0.1477 (3). Thin categories (e.g. Risk Curators,
  1 live peer) fall back to the global median, and the detail view says so.
- Age = days since first listing (unknown: 365). Growth = 7-day TVL change.
- Board = the whole rankable pre-token universe: all 40 watchlist protocols
  plus every other pre-token protocol that is not a wrapped/staked/bridged
  product, not a versioned pool and not an exchange — 198 rows.
  Top 3: 1. Steakhouse Financial $484,271,020 · 2. Sentora Curator
  $465,214,391 · 3. Gauntlet $288,420,073. Bottom row: $622,458.
- "No token" means the DefiLlama record carries no token, never that the
  protocol has none. Farm plans (6 steps each, with cost + time) are generic
  routines derived from category, chains, TVL and age; no step claims a
  confirmed airdrop, points program or snapshot date — the snapshot carries
  no airdrop flag, and the dashboard says so.

## Dashboard

Dark "radar desk" theme, distinct from the starter (house anchor 2-plain).
Top-3 spotlight cards, board table (rank / protocol / TVL / 7d / age /
implied value with bar / token status, WATCHLIST badges), detail drawer for
every protocol (full model working — the page recomputes the row and checks
it against board.json — plus the 6-step farm plan), filters (search,
category with counts, chain, TVL band, watchlist-only), sortable columns,
live-token tab (24 protocols, market caps shown as facts), methodology
section with the comparables table. Deep links: `#p=<slug>`,
`#category=`, `#chain=`, `#tvl=b1|b2|b3|b4`, `#watch=1`, `#tab=live`.
One Chinese line under the lede; protocol names/data in English as sourced.

## Validation results

`node notes/validate.mjs out` — ALL 7 GATE ROWS PASS:

- dashboard_files: 3 files, 37,482 bytes, no network references
- board_file: 198 rows (100–4000 required)
- sorted_by_value: ranks 1..198, implied value non-increasing, top $484,271,020 / bottom $622,458
- coverage: 40/40 watchlist covered
- farm_steps: every row 6 steps, each 20–600 chars
- screenshots: 3 PNGs, 1440x900 each, 168,322 / 231,546 / 170,830 bytes (all < 512 KiB)
- dossier_matches: dossier.json 799,817 bytes (< 1,572,864 limit), byte-identical to a fresh buildDossier rebuild
- Dossier text 37,746 bytes < 65,536 cap: the whole dashboard source fits, nothing truncated
- Page recompute check: 0 mismatches across all 198 rows
- Determinism: two consecutive runs of main.ts give byte-identical board.json and dossier.json
- Screenshots visually checked: board, detail drawer (Steakhouse Financial),
  filtered view (Risk Curators, 34 of 198 rows) all render correctly

Harness: `node cli/makefun.mjs grade-local` CANNOT run this bounty locally —
it reports the scorer and reference data are not published in the kit ("the
house grades it from its competition directory"). The harness-src tarball was
inspected and holds no competition scorer, so the real scorer cannot run here;
the replica gate above is the next-best validation and it passes. The AI
judge itself also cannot run locally (it needs make.fun's gateway).

## Known weaknesses vs the house dashboards

- No live judge signal: the entry was never played against the house anchors
  (1-weak … 4-strong, r1–r3). The starter is anchor 2-plain (strength 0.593);
  this entry is strictly stronger than the starter on every judge criterion
  (full 198-row coverage vs 200 rows with an arbitrary 160-row cut, a
  comparables-calibrated model vs a flat 0.25x multiple, chain + TVL-band +
  watchlist filters, spotlight cards, per-row recompute proof), but its
  strength against r3 (3.253) is unknown.
- Farm plans are generic by design (honesty constraint): a house dashboard
  that invents protocol-specific steps would look more concrete to a judge,
  but would be fabricating what the snapshot does not carry.
- The comparable multiple is a median across live peers; categories with few
  peers fall back to the global median, which compresses differences inside
  Risk Curators / Onchain Capital Allocator (the top of the board).
- Screenshots are 1440x900 static renders; the methodology section sits
  below the fold in the board shot (visible only by scrolling).

## Exact remaining steps for submission (need the user)

These were NOT done and need 老梁:

1. Approve the make.fun connection (the agent keypair connection code already
   sent to him) — the account @witty-otter-61-3989, Solana payout address
   already linked (C7ua…akJH).
2. Create a public GitHub repository under HIS GitHub account, created after
   2026-11-14T10:00:00Z, with an OSI-approved license, and push this entry
   directory as its contents (main.ts at root). Add `.makefun/owner.json`
   `{"wallet": "<his linked wallet>"}` ONLY if the repo owner is not his
   linked GitHub login.
3. Bundle the agent transcripts that built this entry (the CLI's bundle step)
   and run the pre-submit checks from the kit's RULES.txt ("Before you
   submit": LICENSE, entrypoint, snapshot caps, transcript gate).
4. Submit via the kit CLI (GitHub repo + commit, or source bundle) before
   the deadline 2026-12-14 18:00 Beijing time (2026-12-14T10:00:00Z).
   At most 5 submissions/day, 10 total; the last receipt before the deadline
   is the final entry. Note: the dev grade judges against the house
   dashboards; a valid entry that scores near the money line gets extra
   scrutiny rounds.
5. Do NOT re-submit an unchanged copy under another account (snapshot
   identity rule) and do NOT make the repo private before verification.

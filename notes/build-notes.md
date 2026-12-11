# Build notes — token-radar-01 entry (radar-2)

Built 2026-12-11 by the agent session. Kit untouched at
/home/hatch/workspace/makefun/token-radar-01-kit/ (read-only reference).
Keypair never opened, copied or used.

## What was written (fresh, by the agent; vendor file byte-copied from the kit as required)
- main.ts — entrypoint (Node 22+, stdlib only)
- lib/model.ts — model radar-2, board builder, farm plans
- dashboard/index.html, app.css, app.js — static page, no network
- LICENSE (MIT), README.md, HANDOFF.md, notes/validate.mjs, notes/build-notes.md
- screenshots/1-board.png, 2-detail.png, 3-filtered.png — rendered with the
  headless Chromium shell from the built dashboard (1440x900)
- out/ — local build output from `MAKEFUN_OUTPUT_DIR=out node main.ts
  --input <kit>/input/snapshot.json` (board.json, data.js, dashboard/,
  screenshots/, dossier.json)

## Bugs found and fixed while building
1. parseSnapshot dropped `mcap_usd`: every protocol looked pre-token and the
   comparables had no live peers (board was 40 rows, all multiples 0.25).
   Fixed; board became the full 198-row rankable universe.
2. Page recompute disagreed with board.json by a few dollars: the model used
   the full-precision comparable multiple while the page used the rounded one
   stored in data.js. Fixed by rounding the multiple to 4 decimals inside
   impliedValue before computing; recompute now matches on all 198 rows.
3. Detail view said "(Risk Curators, 1 peers)" — now says "global fallback
   (only 1 peer in Risk Curators)" when a category has < 3 live peers.
4. validate.mjs dossier check compared a Buffer with a UTF-8 string
   (string length vs byte length differ on the Chinese line in app.js).
   Fixed to Buffer comparison; dossier rebuild is byte-identical.

## Validation
- `node notes/validate.mjs out` — all 7 gate rows PASS (see HANDOFF.md).
- Two consecutive runs of main.ts produce byte-identical board.json and
  dossier.json (deterministic, as the grader requires).
- `node cli/makefun.mjs grade-local` cannot run this bounty locally: it
  reports the scorer/reference are not published in the kit ("the house
  grades it from its competition directory"). The harness-src tarball was
  checked: it holds grader plumbing but no competition scorer (no
  dossier_matches / board_file implementation), so the real scorer cannot
  run here. The replica gate in notes/validate.mjs implements the seven
  rows from competition.yaml and passes.

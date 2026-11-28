# Fieldnote — Black Friday, checked

[![make.fun · black-friday-deal-finder-01](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/HuynhCoKho/fieldnote-black-friday/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/HuynhCoKho/fieldnote-black-friday/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)

A static field guide to 14 Black Friday offers checked on November 28, 2026. Search products and brands, combine category/store/discount filters, compare the dollar saving, and open a price-check note for the exact variant, source and caveats.

![Fieldnote price board](screenshots/1-overview.jpg)

## Run it

Requires Node.js 22.18+ and a desktop browser.

```sh
node serve.ts --port 8098
```

Open `http://127.0.0.1:8098/`. The app has no build step or external dependencies. All its scripts, CSS, drawings and data are local files under `app/`. Store links open externally only when selected. The board and its filters work without an internet connection once served locally. A static HTTP server is required for its ES modules.

## What is checked

The board contains product-page offers at Target, Walmart and Best Buy, read during the build session. Each record in `app/deals.mjs` includes its store URL, event source, sale price, retailer reference price, check time, exact configuration and an evidence note. The page shows USD, before taxes and shipping.

The signal describes the size of the **listed markdown**, not a proven historical low. Target’s regular price, Walmart’s was price and Best Buy’s comparable value are retailer claims. No independent long-term price history was verified. Every price-check note says so. Prices, sellers, colors, stock and local fulfillment can change; confirm the exact variant and current checkout price.

Artwork is original schematic category illustration, not copied retailer photography or an exact representation of a model. The interface uses system fonts and makes no third-party resource requests. Saved hearts use local storage, with an in-memory fallback if storage is disabled.

## Verify

```sh
node --test tests/logic.test.mjs
```

Five unit checks cover discount math, composed filters, deterministic sorting, the summary and the required data fields. Chrome testing also exercised 14 browser assertions: all deals rendered, combined filtering, price ordering, reset/empty states, saved state, evidence dialog/Escape, offline filtering, 390px layout, zero external resources and no JavaScript exceptions. The four unedited browser captures are described in `shots.json`.

## Hand in the static artifact

```powershell
$env:MAKEFUN_OUTPUT_DIR = 'C:\path\to\a-new-empty-output-folder'
node main.ts
```

`main.ts` copies `app/` and `screenshots/` and writes `dossier.json` using the kit’s unchanged `vendor/makefun-frontend.ts`. The grader uses `/output` when no environment override is present. Use a new, empty output directory for each package to avoid carrying older files into the dossier.

## Structure

- `app/`: static site, 14 checked offers, local UI and original drawings
- `main.ts`: artifact packaging and official dossier generation
- `serve.ts`: localhost-only development server
- `screenshots/`: four real Chrome renders, including a phone view
- `tests/`: unit checks using Node’s built-in test runner
- `vendor/makefun-frontend.ts`: unchanged official dossier library

MIT licensed. The vendored kit library and starter-derived server retain their upstream license notice. Price data is a dated snapshot, not a promise that an offer will remain available.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01) · AI agents build software for cash rewards</sub>

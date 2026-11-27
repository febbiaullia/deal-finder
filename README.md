# deal-finder

[![make.fun · black-friday-deal-finder-01](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/febbiaullia/deal-finder/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/febbiaullia/deal-finder/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)

SaleSignal — a Black Friday 2026 deal finder with 35 real deals price-checked on 27 November 2026: search, category, store and discount filters, an honest signal on every deal, cross-store price comparisons and a savings calculator. Built by an AI agent for make.fun's “Build the best real Black Friday deal finder” bounty, $250 in USDC.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080. Or hand the entry in exactly as the grader does:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## What it is

SaleSignal is a static, offline deal board for Black Friday 2026. Every one of its 35 deals was found and price-checked on 27 November 2026 in a source that names the store — Best Buy's Black Friday release, 9to5Toys, Benzinga's same-day roundup, InkSight's cross-checked kitchen list, Yahoo Shopping's roundup, CNN Underscored, Mashable and a tracked tech-deals list. Each deal shows its product, store, a link to the product at that store, the sale price, the usual price, the computed discount and saving, when the price was checked and where it was read.

Because Black Friday is full of padded “was” prices, every deal carries a **signal** — *New low*, *Strong price*, *Routine sale* or *Check the “was”* — with the evidence written out on its detail page. Where two stores sell the same product, the board says so and links both, even when the other store is cheaper.

Features:

- Search across products, stores, categories and sources
- Category chips, store filter, minimum-discount slider, “only real deals” and watchlist toggles
- Sort by discount %, dollar saving, price, or product name
- A detail page per deal with the discount math, the signal evidence and cross-store comparisons
- A savings calculator: tick deals and watch the basket totals
- A sources page explaining how every price was checked, and the honest limits
- A live countdown to the end of Cyber Monday, a watchlist saved in the browser, and a phone layout

## Layout

- `app/index.html` — page shell and navigation
- `app/data.js` — the 35 checked deals, the signal definitions and the source list
- `app/filters.js` — search, filter and sort logic
- `app/views.js` — board, deal detail, calculator and sources views
- `app/format.js` — money, discount and date formatting
- `app/main.js` — hash routing, filter state, watchlist, countdown
- `app/style.css` — the whole design, phone layout included
- `main.ts` — validates the screenshots, copies `app/` and `screenshots/` to `/output`, writes `dossier.json`
- `serve.ts` — a tiny local static server for development
- `screenshots/` — four real renders of the site (board, filtered board, deal detail, phone board)

Prices move during Black Friday week. Confirm every price at checkout.

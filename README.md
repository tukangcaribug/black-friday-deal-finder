[![make.fun · black-friday-deal-finder-01](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/tukangcaribug/black-friday-deal-finder/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/tukangcaribug/black-friday-deal-finder/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)

# The Friday Ledger — Black Friday 2026 Deal Finder

A static, no-network deal finder for Black Friday 2026. Every deal was read from a
named source on 28 Nov 2026 and carries its product, store, store link, sale price,
usual price, discount, check time and an honest verdict on whether it is really a deal.

## Headline numbers

- **64 deals** across 8 categories (TVs, laptops, audio, smart home, wearables, gaming, home & vacuum, kitchen) and 9 stores (Amazon, Best Buy, Walmart, Target, Costco, Kohl's, B&H Photo, Bass Pro Shops)
- **$10,147 total potential savings** if you bought one of each
- **40% average discount**
- **20 deals at a new low** (lowest price ever tracked for that product)
- **Deepest cut:** Beats Studio Pro at Walmart — $99, was $299 (−67%)
- **Biggest dollar saving:** Lenovo Legion Pro 7i at B&H Photo — $1,300 off

## How the verdict works

- **NEW LOW** — the source calls it the lowest price ever tracked for that product.
- **STRONG DEAL** — a deep cut (roughly 40%+ or a very large dollar saving) on a current model.
- **GOOD DEAL** — a real saving, but not record-breaking.
- **ROUTINE SALE** — a small cut; the page says so instead of dressing it up.

Four products appear at two or three stores (AirPods Pro 3, MacBook Air M5, Dyson V9,
AirTag 2) so the detail page compares the same product across stores, cheapest first.

## How to run it

```sh
node serve.ts
# open http://localhost:8080
```

No build step, no network requests: `app/` is plain HTML, CSS and vanilla JS, and all
deal data lives in `app/data.js`. Each deal links out to its store; store links are
ordinary `<a href>` links.

## Files

- `app/index.html` — page shell
- `app/style.css` — the whole look (original design, no external fonts or images)
- `app/main.js` — routes, search, filters and sorting
- `app/views.js` — list, card, detail and cross-store comparison rendering
- `app/data.js` — the 64 deals, one per line, with source and evidence each
- `main.ts` — copies `app/` and `screenshots/` to `/output` and writes `dossier.json`
- `serve.ts` — tiny static server for local testing
- `screenshots/` — 4 real renders of the site (desktop home, detail, filtered view, phone)

## License

MIT — see `LICENSE`.

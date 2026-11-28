[![make.fun · black-friday-deal-finder-01](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/tukangcaribug/black-friday-deal-finder/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/tukangcaribug/black-friday-deal-finder/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)

# The Friday Ledger — Black Friday 2026 Deal Finder

A static, no-network deal finder for Black Friday 2026. Every deal was read from a
named source on 28 Nov 2026 and carries its product, store, store link, sale price,
usual price, discount, check time and an honest verdict on whether it is really a deal.

## Headline numbers

All four numbers below are computed from the deals in `app/data.js` (see "How the
numbers are checked") — they are not typed in anywhere:

- **77 deals** across 8 categories (TVs, laptops, audio, smart home, wearables, gaming, home & vacuum, kitchen) and 9 stores (Amazon, Best Buy, Walmart, Target, Costco, Kohl's, B&H Photo, Bass Pro Shops, Sonos)
- **$16,630 total potential savings** if you bought one of each
- **39% average discount**
- **20 deals at a new low** (lowest price ever tracked for that product)
- **Deepest cut:** Hisense 98-inch QD5 at Best Buy — $799.99, was $2,499.99 (−68%)
- **Biggest dollar saving:** Hisense 98-inch QD5 at Best Buy — $1,700 off

## How the verdict works

Each deal carries one verdict, assigned when the price was read:

| Verdict | Meaning | Badge |
| --- | --- | --- |
| **NEW LOW** | The source calls it the lowest price ever tracked for that product. | Red |
| **STRONG DEAL** | A deep cut (roughly 40%+ or a very large dollar saving) on a current model. | Amber |
| **GOOD DEAL** | A real saving, but not record-breaking. | Green |
| **ROUTINE SALE** | A small cut; the page says so instead of dressing it up. | Grey |

Percent off is always computed from sale price and usual price (`views.js`), never
typed into the data, so a badge can never disagree with the prices beside it.

Four products appear at two or three stores (AirPods Pro 3, MacBook Air M5, Dyson V9,
AirTag 2) so the detail page compares the same product across stores, cheapest first.
The `group` field in `app/data.js` links those rows together.

## How the numbers are checked

```sh
node --input-type=module -e "
import { deals } from './app/data.js';
import { stats } from './app/views.js';
const s = stats(deals);
console.log(deals.length, 'deals,', '\$' + Math.round(s.totalSaved), 'total saved,',
  s.avgPct + '% average,', s.newLows, 'new lows, deepest:',
  s.best.title, '-' + Math.round((1 - s.best.price / s.best.was) * 100) + '%');
"
```

Expected output: `77 deals, $16630 total saved, 39% average, 20 new lows,
deepest: Hisense 98-inch QD5 Series 4K UHD Smart TV (2026) -68%`.

## How to run it

```sh
node serve.ts
# open http://localhost:8080
```

No build step, no network requests: `app/` is plain HTML, CSS and vanilla JS, and all
deal data lives in `app/data.js`. Each deal links out to its store; store links are
ordinary `<a href>` links. The page reads its data from `app/data.js` at load and
renders search, category/store filters, a minimum-discount filter, four sorts
(biggest % off, most dollars saved, lowest price, best verdict first), one-tap
quick filters (new lows only, 50% off or more, under $100), a biggest-savings
strip and a savings-by-store table. The first 64 deals were read in one pass on
28 Nov 2026; 13 more were added in a second pass the same morning from the
roundups named in each row's `source`.

## Files

- `app/index.html` — page shell
- `app/style.css` — the whole look (original design, no external fonts or images)
- `app/main.js` — routes, search, filters and sorting
- `app/views.js` — list, card, detail and cross-store comparison rendering
- `app/data.js` — the 77 deals, one object per deal, with source and evidence each
- `main.ts` — copies `app/` and `screenshots/` to `/output` and writes `dossier.json`
- `serve.ts` — tiny static server for local testing
- `screenshots/` — 4 real renders of the site (desktop home, detail, filtered view, phone)

## License

MIT — see `LICENSE`.

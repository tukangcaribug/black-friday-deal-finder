// The Friday Ledger: hash routes, live search, filters and sorting over the
// deals in data.js. Everything runs locally; no network request is made by
// this page.
//
// Routes:
//   #/            the deal board, with search + filters + sort
//   #/deal/<id>   one deal, with a same-product cross-store comparison when it
//                 exists (the `group` field in data.js links those deals)
//
// window.__shotReady is false while a page renders and true once it is on
// screen, so a screenshot script knows when to capture.

import { deals, CHECKED_LABEL } from './data.js';
import { deal, list, missing, rows } from './views.js';

const app = document.getElementById('app');

// Percent off is always derived from price/was, never stored in the data.
const percentOff = (d) => Math.round((1 - d.price / d.was) * 100);

// Verdict order for the "best verdict first" sort: a NEW LOW outranks a deep
// cut, which outranks a plain good deal, which outranks a routine sale.
// Unknown verdicts sort last instead of crashing the comparator.
const verdictRank = { 'NEW LOW': 0, 'STRONG DEAL': 1, 'GOOD DEAL': 2, 'ROUTINE SALE': 3 };
const rankOf = (v) => verdictRank[v] ?? 99;

// Live filter + sort state; `mind` is the minimum discount in percent.
const state = { q: '', cat: '', store: '', mind: 0, sort: 'pct' };

export function applyFilters(all, s) {
  const q = s.q.trim().toLowerCase();
  const shown = all.filter(
    (d) =>
      (s.cat === '' || d.category === s.cat) &&
      (s.store === '' || d.store === s.store) &&
      percentOff(d) >= s.mind &&
      (q === '' || `${d.title} ${d.store} ${d.category} ${d.verdict}`.toLowerCase().includes(q)),
  );
  // Sort comparators. `pct` and `save` break ties by dollars saved, so the
  // biggest saving wins when two deals share a discount.
  const by = {
    pct: (a, b) => percentOff(b) - percentOff(a) || b.was - b.price - (a.was - a.price),
    save: (a, b) => b.was - b.price - (a.was - a.price),
    price: (a, b) => a.price - b.price,
    verdict: (a, b) => rankOf(a.verdict) - rankOf(b.verdict) || percentOff(b) - percentOff(a),
  }[s.sort];
  return [...shown].sort(by);
}

// The "#/deal/<id>" part of the hash, or null for the board. A malformed
// percent-escape in the hash must not crash the render — it just means no deal.
function dealIdFromHash(hash) {
  const match = hash.match(/^#\/deal\/([^/?]+)/);
  if (!match) return null;
  try {
    return decodeURIComponent(match[1]);
  } catch {
    return null;
  }
}

function setCount(shown) {
  const count = document.getElementById('count');
  if (count) count.textContent = `Showing ${shown.length} of ${deals.length} deals`;
}

function renderList() {
  const shown = applyFilters(deals, state);
  app.innerHTML = list(deals, { ...state, shown, checkedLabel: CHECKED_LABEL });
  setCount(shown);
  // Wire each control once, on both input and change: typing in the search
  // box and picking from a select both re-render the results immediately.
  const bind = (id, key, parse = (v) => v) => {
    const el = document.getElementById(id);
    if (!el) return;
    const update = () => {
      state[key] = parse(el.value);
      refreshResults();
    };
    el.addEventListener('input', update);
    el.addEventListener('change', update);
  };
  bind('q', 'q');
  bind('cat', 'cat');
  bind('store', 'store');
  bind('mind', 'mind', (v) => Number(v));
  bind('sort', 'sort');
}

function refreshResults() {
  const shown = applyFilters(deals, state);
  const results = document.getElementById('results');
  if (results) results.innerHTML = rows(shown);
  setCount(shown);
}

function render() {
  window.__shotReady = false;
  const id = dealIdFromHash(location.hash);
  if (id) {
    const found = deals.find((d) => d.id === id);
    document.title = `${found ? found.title : 'Not found'} | The Friday Ledger`;
    app.innerHTML = found ? deal(found, deals) : missing();
  } else {
    document.title = 'The Friday Ledger — Black Friday 2026 Deal Finder';
    renderList();
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

window.addEventListener('hashchange', render);
render();

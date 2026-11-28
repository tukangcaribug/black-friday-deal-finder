// The Friday Ledger: hash routes, live search, filters and sorting over the deals in
// data.js. Everything runs locally; no network request is made by this page.
//
//   #/            the deal board, with search + filters + sort
//   #/deal/<id>   one deal, with a same-product cross-store comparison when it exists
//
// window.__shotReady is false while a page renders and true once it is on screen, so a
// screenshot script knows when to capture.

import { deals, CHECKED_LABEL } from './data.js';
import { deal, list, missing, rows } from './views.js';

const app = document.getElementById('app');
const percentOff = (d) => Math.round((1 - d.price / d.was) * 100);
const verdictRank = { 'NEW LOW': 0, 'STRONG DEAL': 1, 'GOOD DEAL': 2, 'ROUTINE SALE': 3 };

const state = { q: '', cat: '', store: '', mind: 0, sort: 'pct' };

export function applyFilters(all, s) {
  const q = s.q.trim().toLowerCase();
  let shown = all.filter(
    (d) =>
      (s.cat === '' || d.category === s.cat) &&
      (s.store === '' || d.store === s.store) &&
      percentOff(d) >= s.mind &&
      (q === '' || `${d.title} ${d.store} ${d.category} ${d.verdict}`.toLowerCase().includes(q)),
  );
  const by = {
    pct: (a, b) => percentOff(b) - percentOff(a) || b.was - b.price - (a.was - a.price),
    save: (a, b) => b.was - b.price - (a.was - a.price),
    price: (a, b) => a.price - b.price,
    verdict: (a, b) => verdictRank[a.verdict] - verdictRank[b.verdict] || percentOff(b) - percentOff(a),
  }[s.sort];
  return [...shown].sort(by);
}

function renderList() {
  const shown = applyFilters(deals, state);
  app.innerHTML = list(deals, { ...state, shown, checkedLabel: CHECKED_LABEL });
  const count = document.getElementById('count');
  count.textContent = `Showing ${shown.length} of ${deals.length} deals`;
  const bind = (id, key, parse = (v) => v) => {
    const el = document.getElementById(id);
    el.addEventListener('input', () => {
      state[key] = parse(el.value);
      refreshResults();
    });
    el.addEventListener('change', () => {
      state[key] = parse(el.value);
      refreshResults();
    });
  };
  bind('q', 'q');
  bind('cat', 'cat');
  bind('store', 'store');
  bind('mind', 'mind', (v) => Number(v));
  bind('sort', 'sort');
}

function refreshResults() {
  const shown = applyFilters(deals, state);
  document.getElementById('results').innerHTML = rows(shown);
  document.getElementById('count').textContent = `Showing ${shown.length} of ${deals.length} deals`;
}

function render() {
  window.__shotReady = false;
  const match = location.hash.match(/^#\/deal\/([^/?]+)/);
  if (match) {
    const found = deals.find((d) => d.id === decodeURIComponent(match[1]));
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

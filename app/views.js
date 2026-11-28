// HTML for each page, built from the deal data. Every value is escaped before
// it goes into the page. Percent off and dollars saved are always computed
// from price/was, never read from the data — so the numbers on screen can
// never disagree with the prices.
//
// Verdicts (see README.md): NEW LOW is the lowest price ever tracked for the
// product; STRONG DEAL is a deep cut on a current model; GOOD DEAL is a real
// saving; ROUTINE SALE is a small cut the page says so about. The class names
// below map each verdict to its badge colour in style.css.

const escape = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const usd = (n) => {
  const v = Number(n);
  if (!Number.isFinite(v)) return '$—';
  return `$${v.toLocaleString('en-US', { minimumFractionDigits: Number.isInteger(v) ? 0 : 2, maximumFractionDigits: 2 })}`;
};
const percentOff = (d) => Math.round((1 - d.price / d.was) * 100);
const saved = (d) => d.was - d.price;
const day = (iso) => new Date(iso).toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'UTC' }) + ' UTC';
const verdictClass = (v) => ({ 'NEW LOW': 'v-new', 'STRONG DEAL': 'v-strong', 'GOOD DEAL': 'v-good', 'ROUTINE SALE': 'v-routine' })[v] || 'v-good';

// Headline numbers for the hero: total savings, average discount, deepest cut
// and how many deals are new lows. Empty input yields zeros, not NaN.
export function stats(deals) {
  if (!deals || deals.length === 0) return { totalSaved: 0, avgPct: 0, best: null, newLows: 0 };
  const totalSaved = deals.reduce((a, d) => a + saved(d), 0);
  const avgPct = Math.round(deals.reduce((a, d) => a + percentOff(d), 0) / deals.length);
  // Deepest cut wins; ties break by dollars saved, so a $200 saving beats a
  // $40 saving at the same percent off.
  const best = [...deals].sort((a, b) => percentOff(b) - percentOff(a) || saved(b) - saved(a))[0];
  const newLows = deals.filter((d) => d.verdict === 'NEW LOW').length;
  return { totalSaved, avgPct, best, newLows };
}

// Top deals by dollars saved, for the hero strip: the biggest cuts first,
// ties broken by percent off. Returns the deals themselves so the strip can
// link straight to each detail page.
export function topSavers(deals, n = 5) {
  if (!deals || deals.length === 0) return [];
  return [...deals].sort((a, b) => saved(b) - saved(a) || percentOff(b) - percentOff(a)).slice(0, n);
}

// Savings by store: one row per store with its deal count and total dollars
// saved, richest store first. Computed from the data, so a new store in
// data.js shows up here with no other change.
export function storeSummary(deals) {
  const by = new Map();
  for (const d of deals || []) {
    const row = by.get(d.store) || { store: d.store, count: 0, totalSaved: 0 };
    row.count += 1;
    row.totalSaved += saved(d);
    by.set(d.store, row);
  }
  return [...by.values()].sort((a, b) => b.totalSaved - a.totalSaved || b.count - a.count);
}

export function card(d) {
  return `<article class="card">
  <div class="card-top"><span class="cat">${escape(d.category)}</span><span class="verdict ${verdictClass(d.verdict)}">${escape(d.verdict)}</span></div>
  <h3><a href="#/deal/${encodeURIComponent(d.id)}">${escape(d.title)}</a></h3>
  <p class="store">${escape(d.store)}</p>
  <p class="price-row"><span class="price">${usd(d.price)}</span> <s class="was">${usd(d.was)}</s> <span class="pct">-${percentOff(d)}%</span></p>
  <p class="save">You save ${usd(saved(d))}</p>
  <p class="meta">Checked ${day(d.checked)}</p>
  <p class="actions"><a class="btn" href="${escape(d.url)}" target="_blank" rel="noopener">See it at ${escape(d.store)} &#8599;</a> <a class="btn ghost" href="#/deal/${encodeURIComponent(d.id)}">Details</a></p>
</article>`;
}

export function rows(deals) {
  if (deals.length === 0) return '<p class="empty">No deal matches those filters. Clear the search or lower the minimum discount.</p>';
  return `<div class="grid">${deals.map(card).join('')}</div>`;
}

export function list(deals, filters) {
  const s = stats(deals);
  // Filter options come from the data itself, so a new category or store in
  // data.js shows up here with no other change.
  const cats = [...new Set(deals.map((d) => d.category))].sort();
  const stores = [...new Set(deals.map((d) => d.store))].sort();
  const opt = (v, label, sel) => `<option value="${escape(v)}"${sel === v ? ' selected' : ''}>${escape(label)}</option>`;
  const deepest = s.best ? `${escape(s.best.title)} &middot; -${percentOff(s.best)}%` : '—';
  const storeCount = new Set(deals.map((d) => d.store)).size;
  return `<section class="hero">
  <p class="kicker">Black Friday 2026 &middot; checked ${escape(filters.checkedLabel)}</p>
  <h1>The Friday Ledger</h1>
  <p class="lede">Every deal below was read from a named source on 28 Nov 2026, with its sale price, usual price and a straight verdict on whether it is really a deal. No inflated &ldquo;was&rdquo; prices, no filler.</p>
  <dl class="stats">
    <div><dt>Deals checked</dt><dd>${deals.length}</dd></div>
    <div><dt>Total you could save</dt><dd>${usd(Math.round(s.totalSaved))}</dd></div>
    <div><dt>Average discount</dt><dd>${s.avgPct}%</dd></div>
    <div><dt>New lows</dt><dd>${s.newLows}</dd></div>
    <div><dt>Stores checked</dt><dd>${storeCount}</dd></div>
    <div class="deep"><dt>Deepest cut</dt><dd>${deepest}</dd></div>
  </dl>
</section>
<section class="top5" aria-label="Biggest savings">
  <h2>Biggest savings</h2>
  <ol>
    ${topSavers(deals).map((d, i) => `<li><span class="rank">${i + 1}</span> <a href="#/deal/${encodeURIComponent(d.id)}">${escape(d.title)}</a> <span class="top5-save">save ${usd(saved(d))}</span> <span class="top5-price">${usd(d.price)} <s>${usd(d.was)}</s></span></li>`).join('')}
  </ol>
</section>
<section class="controls" aria-label="Find a deal">
  <label>Search <input id="q" type="search" placeholder="TV, AirPods, Dyson&hellip;" value="${escape(filters.q)}"></label>
  <label>Category <select id="cat"><option value="">All categories</option>${cats.map((c) => opt(c, c, filters.cat)).join('')}</select></label>
  <label>Store <select id="store"><option value="">All stores</option>${stores.map((c) => opt(c, c, filters.store)).join('')}</select></label>
  <label>Min. discount <select id="mind"><option value="0">Any discount</option>${[20, 30, 40, 50, 60].map((n) => opt(String(n), `${n}% or more`, String(filters.mind))).join('')}</select></label>
  <label>Sort by <select id="sort">
    ${opt('pct', 'Biggest % off', filters.sort)}${opt('save', 'Most dollars saved', filters.sort)}${opt('price', 'Lowest price', filters.sort)}${opt('verdict', 'Best verdict first', filters.sort)}
  </select></label>
</section>
<div class="chips" role="group" aria-label="Quick filters">
  <button type="button" id="chip-new" aria-pressed="${filters.onlyNew ? 'true' : 'false'}"${filters.onlyNew ? ' class="on"' : ''}>New lows only</button>
  <button type="button" id="chip-deep" aria-pressed="${filters.mind >= 50 ? 'true' : 'false'}"${filters.mind >= 50 ? ' class="on"' : ''}>50% off or more</button>
  <button type="button" id="chip-cheap" aria-pressed="${filters.maxPrice > 0 ? 'true' : 'false'}"${filters.maxPrice > 0 ? ' class="on"' : ''}>Under $100</button>
  <button type="button" id="chip-clear">Clear filters</button>
</div>
<p class="count" id="count"></p>
<div id="results">${rows(filters.shown)}</div>
<section class="stores" aria-label="Savings by store">
  <h2>Savings by store</h2>
  <table><thead><tr><th>Store</th><th>Deals</th><th>Total saved</th></tr></thead><tbody>
    ${storeSummary(deals).map((r) => `<tr><td>${escape(r.store)}</td><td>${r.count}</td><td>${usd(Math.round(r.totalSaved))}</td></tr>`).join('')}
  </tbody></table>
</section>`;
}

export function deal(d, all) {
  // Same product at other stores, if any: the detail page compares them,
  // cheapest first, with this deal's row highlighted.
  const mates = d.group ? all.filter((x) => x.group === d.group && x.id !== d.id) : [];
  const compare = mates.length
    ? `<section class="compare"><h2>Same product, other stores</h2><table><thead><tr><th>Store</th><th>Price</th><th>Usual</th><th>Off</th><th></th></tr></thead><tbody>
      ${[d, ...mates].sort((a, b) => a.price - b.price).map((x) => `<tr${x.id === d.id ? ' class="here"' : ''}><td>${escape(x.store)}</td><td><strong>${usd(x.price)}</strong></td><td><s>${usd(x.was)}</s></td><td>-${percentOff(x)}%</td><td>${x.id === d.id ? 'This deal' : `<a href="#/deal/${encodeURIComponent(x.id)}">View</a>`}</td></tr>`).join('')}
      </tbody></table><p class="note">Cheapest first. Prices were all checked on the same day from the sources named below.</p></section>`
    : '';
  return `<p><a href="#/">&larr; All deals</a></p>
<article class="detail">
  <p class="card-top"><span class="cat">${escape(d.category)}</span><span class="verdict ${verdictClass(d.verdict)}">${escape(d.verdict)}</span></p>
  <h1>${escape(d.title)}</h1>
  <p class="price-row big"><span class="price">${usd(d.price)}</span> <s class="was">${usd(d.was)}</s> <span class="pct">-${percentOff(d)}%</span></p>
  <p class="save">You save ${usd(saved(d))} off the usual price.</p>
  <dl class="facts">
    <dt>Store</dt><dd>${escape(d.store)}</dd>
    <dt>Category</dt><dd>${escape(d.category)}</dd>
    <dt>Price checked</dt><dd>${day(d.checked)}</dd>
    <dt>Read in</dt><dd>${escape(d.source)}</dd>
  </dl>
  <p class="evidence"><strong>Is it really a deal?</strong> ${escape(d.evidence)}</p>
  <p class="actions"><a class="btn" href="${escape(d.url)}" target="_blank" rel="noopener">See it at ${escape(d.store)} &#8599;</a></p>
</article>
${compare}`;
}

export function missing() {
  return `<h1>Not found</h1>
<p>There is no deal at this address. <a href="#/">See all deals</a>.</p>`;
}

// Views: the deal board, one deal's detail page, the savings calculator and
// the sources page. Each returns an HTML string; main.js wires the events.

import { DEALS, SIGNALS, SOURCES } from "./data.js";
import { money, discountPct, saving, checkedLabel, esc } from "./format.js";
import { SORTS, categoriesOf, storesOf, boardStats } from "./filters.js";

export function signalChip(deal) {
  const s = SIGNALS[deal.signal];
  return `<span class="signal signal-${deal.signal}" title="${esc(s.blurb)}">${esc(s.label)}</span>`;
}

export function dealCard(deal, watched) {
  const pct = discountPct(deal);
  return `
  <article class="card">
    <div class="card-top">
      <span class="store">${esc(deal.store)}</span>
      <span class="cat">${esc(deal.category)}</span>
      <button class="star ${watched ? "on" : ""}" data-watch="${deal.id}" aria-label="Watch this deal" title="Watch this deal">★</button>
    </div>
    <h3 class="card-title"><a href="#/deal/${deal.id}">${esc(deal.title)}</a></h3>
    <div class="price-row">
      <span class="price">${money(deal.price)}</span>
      <span class="was">${money(deal.was)}</span>
      <span class="pct">−${pct}%</span>
    </div>
    <p class="save-line">You save ${money(saving(deal))}</p>
    <div class="card-meta">${signalChip(deal)}</div>
    <p class="checked">Checked ${checkedLabel(deal.checked)} · ${esc(deal.source)}</p>
    <div class="card-actions">
      <a class="btn btn-ghost" href="#/deal/${deal.id}">Details</a>
      <a class="btn btn-buy" href="${esc(deal.url)}" target="_blank" rel="noopener">View at ${esc(deal.store)} ↗</a>
    </div>
  </article>`;
}

function filterBar(filters, deals) {
  const cats = ["All", ...categoriesOf(deals)];
  const stores = ["All", ...storesOf(deals)];
  const catChips = cats
    .map((c) => `<button class="chip ${filters.category === c ? "active" : ""}" data-cat="${esc(c)}">${esc(c)}</button>`)
    .join("");
  const storeOptions = stores
    .map((s) => `<option value="${esc(s)}" ${filters.store === s ? "selected" : ""}>${esc(s)}</option>`)
    .join("");
  const sortOptions = SORTS.map(
    (s) => `<option value="${s.id}" ${filters.sort === s.id ? "selected" : ""}>${esc(s.label)}</option>`,
  ).join("");
  return `
  <section class="filters" aria-label="Search and filters">
    <div class="filter-row">
      <label class="search-box">
        <span class="search-icon" aria-hidden="true">⌕</span>
        <input id="q" type="search" placeholder="Search products, stores, categories…" value="${esc(filters.q)}" autocomplete="off">
      </label>
      <label class="select-box">Store
        <select id="store">${storeOptions}</select>
      </label>
      <label class="select-box">Sort by
        <select id="sort">${sortOptions}</select>
      </label>
    </div>
    <div class="filter-row chips-row" role="group" aria-label="Category">${catChips}</div>
    <div class="filter-row slider-row">
      <label class="slider-box">At least
        <input id="minDiscount" type="range" min="0" max="60" step="5" value="${filters.minDiscount}">
        <output id="minDiscountOut">${filters.minDiscount}% off</output>
      </label>
      <label class="toggle"><input id="realOnly" type="checkbox" ${filters.realOnly ? "checked" : ""}> Only real deals (new lows &amp; strong prices)</label>
      <label class="toggle"><input id="watchOnly" type="checkbox" ${filters.watchOnly ? "checked" : ""}> My watchlist</label>
    </div>
  </section>`;
}

export function boardView(shown, filters, watchlist) {
  const stats = boardStats(DEALS);
  const cards = shown.map((d) => dealCard(d, watchlist.has(d.id))).join("");
  const empty = shown.length === 0
    ? `<div class="empty"><h3>No deals match those filters</h3><p>Try a lower minimum discount or clear the search.</p><button class="btn btn-buy" data-reset>Reset filters</button></div>`
    : "";
  return `
  <section class="hero">
    <h1>Black Friday 2026, checked honestly.</h1>
    <p class="hero-sub">Every deal on this board was found and price-checked on <strong>27 November 2026</strong> in a source that names the store. Each one carries a signal that says whether the discount is real — and the evidence behind it.</p>
    <div class="stats">
      <div class="stat"><strong>${stats.count}</strong><span>deals tracked</span></div>
      <div class="stat"><strong>${stats.stores}</strong><span>stores</span></div>
      <div class="stat"><strong>${stats.avgDiscount}%</strong><span>average discount</span></div>
      <div class="stat"><strong>${money(stats.totalSaving)}</strong><span>total savings on board</span></div>
      <div class="stat"><strong>${stats.newLows}</strong><span>new all-time lows</span></div>
    </div>
  </section>
  ${filterBar(filters, DEALS)}
  <p class="result-count">Showing <strong>${shown.length}</strong> of ${DEALS.length} deals</p>
  <section class="grid">${cards}</section>
  ${empty}`;
}

export function dealView(deal, watched) {
  const pct = discountPct(deal);
  const s = SIGNALS[deal.signal];
  const also = deal.alsoAt
    ? `<div class="also-box">
         <h3>Same product, another store</h3>
         <p><strong>${esc(deal.alsoAt.store)}</strong> lists it at <strong>${money(deal.alsoAt.price)}</strong> — ${deal.alsoAt.price < deal.price ? `${money(deal.price - deal.alsoAt.price)} less than here` : deal.alsoAt.price > deal.price ? `${money(deal.alsoAt.price - deal.price)} more than here` : "the same price"}.</p>
         <a class="btn btn-ghost" href="${esc(deal.alsoAt.url)}" target="_blank" rel="noopener">View at ${esc(deal.alsoAt.store)} ↗</a>
       </div>`
    : "";
  return `
  <p class="crumb"><a href="#/">← All deals</a></p>
  <article class="detail">
    <div class="detail-head">
      <span class="store">${esc(deal.store)}</span>
      <span class="cat">${esc(deal.category)}</span>
      <button class="star ${watched ? "on" : ""}" data-watch="${deal.id}" aria-label="Watch this deal" title="Watch this deal">★</button>
    </div>
    <h1>${esc(deal.title)}</h1>
    <div class="detail-price">
      <span class="price big">${money(deal.price)}</span>
      <span class="was big">${money(deal.was)}</span>
      <span class="pct big">−${pct}%</span>
    </div>
    <p class="save-line big">You save ${money(saving(deal))} against the usual price.</p>
    <div class="signal-box signal-box-${deal.signal}">
      <h3>${signalChip(deal)} Is it really a deal?</h3>
      <p>${esc(s.blurb)}</p>
      <p class="evidence"><strong>Evidence:</strong> ${esc(deal.evidence)}</p>
    </div>
    <dl class="facts">
      <div><dt>Store</dt><dd>${esc(deal.store)}</dd></div>
      <div><dt>Category</dt><dd>${esc(deal.category)}</dd></div>
      <div><dt>Sale price</dt><dd>${money(deal.price)}</dd></div>
      <div><dt>Usual price</dt><dd>${money(deal.was)}</dd></div>
      <div><dt>Discount</dt><dd>${pct}% (${money(saving(deal))} off)</dd></div>
      <div><dt>Price checked</dt><dd>${checkedLabel(deal.checked)}</dd></div>
      <div><dt>Where it was read</dt><dd>${esc(deal.source)}</dd></div>
    </dl>
    ${also}
    <p class="detail-actions">
      <a class="btn btn-buy big" href="${esc(deal.url)}" target="_blank" rel="noopener">View this deal at ${esc(deal.store)} ↗</a>
    </p>
    <p class="fineprint">Prices move during Black Friday week and stock runs out. This price was read on 27 November 2026 — confirm it at checkout before you pay.</p>
  </article>`;
}

export function calculatorView(picked) {
  const rows = DEALS.map((d) => `
    <label class="calc-row">
      <input type="checkbox" data-pick="${d.id}" ${picked.has(d.id) ? "checked" : ""}>
      <span class="calc-title">${esc(d.title)} <span class="calc-store">· ${esc(d.store)}</span></span>
      <span class="calc-prices"><span class="was">${money(d.was)}</span> → <strong>${money(d.price)}</strong> <span class="pct">−${discountPct(d)}%</span></span>
    </label>`).join("");
  const chosen = DEALS.filter((d) => picked.has(d.id));
  const totalWas = chosen.reduce((sum, d) => sum + d.was, 0);
  const totalNow = chosen.reduce((sum, d) => sum + d.price, 0);
  const totalSave = totalWas - totalNow;
  const avg = chosen.length ? Math.round(chosen.reduce((sum, d) => sum + discountPct(d), 0) / chosen.length) : 0;
  return `
  <h1 class="page-title">Savings calculator</h1>
  <p class="page-sub">Tick the deals you are thinking of buying. The basket totals update as you go — no prices here are typed in by hand, they all come from the checked board.</p>
  <div class="calc-layout">
    <div class="calc-list">${rows}</div>
    <aside class="calc-summary">
      <h2>Your basket</h2>
      <dl class="facts">
        <div><dt>Items picked</dt><dd>${chosen.length}</dd></div>
        <div><dt>Usual total</dt><dd>${money(totalWas)}</dd></div>
        <div><dt>Sale total</dt><dd>${money(totalNow)}</dd></div>
        <div><dt>You save</dt><dd class="save-strong">${money(totalSave)}</dd></div>
        <div><dt>Average discount</dt><dd>${avg}%</dd></div>
      </dl>
      <button class="btn btn-ghost" data-clear-picks>Clear basket</button>
      <p class="fineprint">Totals use the prices checked on 27 November 2026. Confirm each price at the store before paying.</p>
    </aside>
  </div>`;
}

export function sourcesView() {
  const items = SOURCES.map((s) => `
    <li class="source-item"><h3>${esc(s.name)}</h3><p>${esc(s.detail)}</p></li>`).join("");
  const legend = Object.entries(SIGNALS).map(([key, s]) => `
    <li><span class="signal signal-${key}">${esc(s.label)}</span> ${esc(s.blurb)}</li>`).join("");
  return `
  <h1 class="page-title">How these prices were checked</h1>
  <p class="page-sub">SaleSignal only lists a deal when a store or a deals source that names the store showed the product, the store, the sale price and the usual price. Every price on the board was read on <strong>27 November 2026</strong> and each deal names where it was read. Nothing is invented, and no product, store, price or link appears here unless a source showed it.</p>
  <h2 class="section-title">The deal signal</h2>
  <p>Black Friday is full of padded “was” prices. Each deal carries one of four signals, with the evidence written out on its detail page:</p>
  <ul class="legend">${legend}</ul>
  <h2 class="section-title">Sources used</h2>
  <ul class="sources">${items}</ul>
  <h2 class="section-title">Honest limits</h2>
  <ul class="limits">
    <li>Prices move all day during Black Friday week. A price checked in the morning can be gone by the evening — always confirm at checkout.</li>
    <li>Where two stores sell the same product, the board says so and links both, even when the other store is cheaper.</li>
    <li>Best Buy publishes savings rather than regular prices, so its “was” prices are the sale price plus Best Buy's stated saving.</li>
    <li>Gift-card events (like Apple's) are not price cuts, so they are mentioned in deal notes rather than counted as discounts.</li>
  </ul>`;
}

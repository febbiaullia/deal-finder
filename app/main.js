// SaleSignal entry point: hash routing, filter state, watchlist and the
// Cyber Monday countdown. Everything runs locally; the only links that leave
// the page are the store links on each deal.

import { DEALS } from "./data.js";
import { applyFilters, defaultFilters } from "./filters.js";
import { boardView, dealView, calculatorView, sourcesView } from "./views.js";

const app = document.getElementById("app");
const filters = defaultFilters();

// Watchlist and calculator picks persist in localStorage; if storage is
// unavailable (private mode, file:// quirks) the site still works in memory.
function loadSet(key) {
  try {
    return new Set(JSON.parse(localStorage.getItem(key) ?? "[]"));
  } catch {
    return new Set();
  }
}
const watchlist = loadSet("salesignal-watch");
const picks = loadSet("salesignal-picks");

function saveState() {
  try {
    localStorage.setItem("salesignal-watch", JSON.stringify([...watchlist]));
    localStorage.setItem("salesignal-picks", JSON.stringify([...picks]));
  } catch {
    // In-memory only; nothing else to do.
  }
}

function parseRoute() {
  const hash = location.hash.replace(/^#/, "") || "/";
  const [path, query] = hash.split("?");
  const params = new URLSearchParams(query ?? "");
  return { path, params };
}

function applyQueryToFilters(params) {
  if (params.has("cat")) filters.category = params.get("cat");
  if (params.has("store")) filters.store = params.get("store");
  if (params.has("sort")) filters.sort = params.get("sort");
  if (params.has("q")) filters.q = params.get("q");
  if (params.has("min")) filters.minDiscount = Number(params.get("min")) || 0;
  if (params.has("real")) filters.realOnly = params.get("real") === "1";
}

function render() {
  const { path, params } = parseRoute();
  if (path === "/" || path === "") {
    applyQueryToFilters(params);
    app.innerHTML = boardView(applyFilters(DEALS, filters, watchlist), filters, watchlist);
    wireBoard();
  } else if (path.startsWith("/deal/")) {
    const deal = DEALS.find((d) => d.id === path.slice("/deal/".length));
    app.innerHTML = deal
      ? dealView(deal, watchlist.has(deal.id))
      : `<div class="empty"><h3>That deal is not on the board</h3><p><a href="#/">Back to all deals</a></p></div>`;
  } else if (path === "/calculator") {
    app.innerHTML = calculatorView(picks);
    wireCalculator();
  } else if (path === "/sources") {
    app.innerHTML = sourcesView();
  } else {
    app.innerHTML = `<div class="empty"><h3>Page not found</h3><p><a href="#/">Back to all deals</a></p></div>`;
  }
  markNav(path);
  window.scrollTo({ top: 0 });
}

function markNav(path) {
  document.querySelectorAll(".nav a").forEach((a) => {
    const target = a.getAttribute("href").replace("#", "");
    a.classList.toggle("active", target === path || (target === "/" && path.startsWith("/deal/")));
  });
}

function rerenderBoardKeepingFocus() {
  const active = document.activeElement;
  const keepSearch = active && active.id === "q";
  const caret = keepSearch ? active.selectionStart : null;
  app.innerHTML = boardView(applyFilters(DEALS, filters, watchlist), filters, watchlist);
  wireBoard();
  if (keepSearch) {
    const input = document.getElementById("q");
    input.focus();
    input.setSelectionRange(caret, caret);
  }
}

function wireBoard() {
  const q = document.getElementById("q");
  if (q) q.addEventListener("input", () => { filters.q = q.value; rerenderBoardKeepingFocus(); });
  const store = document.getElementById("store");
  if (store) store.addEventListener("change", () => { filters.store = store.value; rerenderBoardKeepingFocus(); });
  const sort = document.getElementById("sort");
  if (sort) sort.addEventListener("change", () => { filters.sort = sort.value; rerenderBoardKeepingFocus(); });
  const min = document.getElementById("minDiscount");
  if (min) min.addEventListener("input", () => {
    filters.minDiscount = Number(min.value);
    document.getElementById("minDiscountOut").textContent = `${min.value}% off`;
    rerenderBoardKeepingFocus();
  });
  const real = document.getElementById("realOnly");
  if (real) real.addEventListener("change", () => { filters.realOnly = real.checked; rerenderBoardKeepingFocus(); });
  const watch = document.getElementById("watchOnly");
  if (watch) watch.addEventListener("change", () => { filters.watchOnly = watch.checked; rerenderBoardKeepingFocus(); });
  document.querySelectorAll("[data-cat]").forEach((chip) =>
    chip.addEventListener("click", () => { filters.category = chip.dataset.cat; rerenderBoardKeepingFocus(); }));
  const reset = document.querySelector("[data-reset]");
  if (reset) reset.addEventListener("click", () => { Object.assign(filters, defaultFilters()); rerenderBoardKeepingFocus(); });
}

function wireCalculator() {
  document.querySelectorAll("[data-pick]").forEach((box) =>
    box.addEventListener("change", () => {
      if (box.checked) picks.add(box.dataset.pick); else picks.delete(box.dataset.pick);
      saveState();
      app.innerHTML = calculatorView(picks);
      wireCalculator();
    }));
  const clear = document.querySelector("[data-clear-picks]");
  if (clear) clear.addEventListener("click", () => {
    picks.clear();
    saveState();
    app.innerHTML = calculatorView(picks);
    wireCalculator();
  });
}

document.addEventListener("click", (event) => {
  const star = event.target.closest("[data-watch]");
  if (!star) return;
  const id = star.dataset.watch;
  if (watchlist.has(id)) watchlist.delete(id); else watchlist.add(id);
  saveState();
  render();
});

// Cyber Monday 2026 is Monday 30 November; count down to the end of that day
// (UTC) so the header always shows how much of the sale window is left.
const SALE_END = new Date("2026-12-01T00:00:00Z").getTime();
function tickCountdown() {
  const el = document.getElementById("countdown");
  if (!el) return;
  const left = SALE_END - Date.now();
  if (left <= 0) { el.textContent = "The Black Friday window has closed."; return; }
  const days = Math.floor(left / 86400000);
  const hours = Math.floor((left % 86400000) / 3600000);
  const mins = Math.floor((left % 3600000) / 60000);
  el.textContent = `Cyber Monday ends in ${days}d ${hours}h ${mins}m`;
}
tickCountdown();
setInterval(tickCountdown, 60000);

window.addEventListener("hashchange", render);
render();

// Search, filter and sort logic for the deal board. Pure functions over the
// deal list so the views stay declarative and the rules are testable.

import { discountPct, saving } from "./format.js";

export const SORTS = [
  { id: "discount", label: "Biggest discount %" },
  { id: "saving", label: "Biggest $ saving" },
  { id: "price-asc", label: "Price: low to high" },
  { id: "price-desc", label: "Price: high to low" },
  { id: "title", label: "Product A–Z" },
];

export function defaultFilters() {
  return {
    q: "",
    category: "All",
    store: "All",
    minDiscount: 0,
    realOnly: false,
    sort: "discount",
  };
}

export function categoriesOf(deals) {
  return [...new Set(deals.map((d) => d.category))].sort();
}

export function storesOf(deals) {
  return [...new Set(deals.map((d) => d.store))].sort();
}

export function applyFilters(deals, filters, watchlist) {
  const q = filters.q.trim().toLowerCase();
  const out = deals.filter((d) => {
    if (filters.category !== "All" && d.category !== filters.category) return false;
    if (filters.store !== "All" && d.store !== filters.store) return false;
    if (discountPct(d) < filters.minDiscount) return false;
    if (filters.realOnly && d.signal !== "new-low" && d.signal !== "strong") return false;
    if (filters.watchOnly && !watchlist.has(d.id)) return false;
    if (q) {
      const hay = `${d.title} ${d.store} ${d.category} ${d.source}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
  return sortDeals(out, filters.sort);
}

export function sortDeals(deals, sortId) {
  const by = {
    discount: (a, b) => discountPct(b) - discountPct(a) || saving(b) - saving(a),
    saving: (a, b) => saving(b) - saving(a),
    "price-asc": (a, b) => a.price - b.price,
    "price-desc": (a, b) => b.price - a.price,
    title: (a, b) => a.title.localeCompare(b.title),
  };
  return [...deals].sort(by[sortId] ?? by.discount);
}

export function boardStats(deals) {
  const pcts = deals.map(discountPct);
  const totalSaving = deals.reduce((sum, d) => sum + saving(d), 0);
  return {
    count: deals.length,
    stores: storesOf(deals).length,
    categories: categoriesOf(deals).length,
    avgDiscount: Math.round(pcts.reduce((a, b) => a + b, 0) / deals.length),
    maxDiscount: Math.max(...pcts),
    totalSaving,
    newLows: deals.filter((d) => d.signal === "new-low").length,
  };
}

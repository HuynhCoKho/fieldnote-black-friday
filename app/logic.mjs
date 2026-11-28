export function calculateDiscount(salePrice, regularPrice) {
  const savings = Math.round((regularPrice - salePrice) * 100) / 100;
  return { savings, discountPct: Math.round((savings / regularPrice) * 1000) / 10 };
}

function matchesQuery(deal, query) {
  if (!query) return true;
  const haystack = [deal.product, deal.brand, deal.model, deal.store, deal.category].join(' ').toLowerCase();
  return haystack.includes(query.trim().toLowerCase());
}

export function filterAndSort(deals, filters = {}) {
  const { query = '', category = 'all', store = 'all', minDiscount = 0, sort = 'discount' } = filters;
  const filtered = deals.filter((deal) =>
    matchesQuery(deal, query) &&
    (category === 'all' || deal.category === category) &&
    (store === 'all' || deal.store === store) &&
    deal.discountPct >= Number(minDiscount)
  );

  const comparators = {
    discount: (a, b) => b.discountPct - a.discountPct || b.savings - a.savings,
    savings: (a, b) => b.savings - a.savings || b.discountPct - a.discountPct,
    price: (a, b) => a.salePrice - b.salePrice || b.discountPct - a.discountPct,
    checked: (a, b) => Date.parse(b.checkedAt) - Date.parse(a.checkedAt),
  };
  return filtered.sort(comparators[sort] ?? comparators.discount);
}

export function summarizeDeals(deals) {
  return {
    count: deals.length,
    stores: new Set(deals.map((deal) => deal.store)).size,
    bestSaving: deals.length ? Math.max(...deals.map((deal) => deal.savings)) : 0,
    checkedAt: deals.length ? deals.map((deal) => deal.checkedAt).sort().at(-1) : null,
  };
}

export function discountSignal(discountPct) {
  if (discountPct >= 50) return { tone: 'wide', label: 'Large listed cut' };
  if (discountPct >= 35) return { tone: 'notable', label: 'Notable markdown' };
  if (discountPct >= 20) return { tone: 'moderate', label: 'Moderate markdown' };
  return { tone: 'small', label: 'Small price move' };
}

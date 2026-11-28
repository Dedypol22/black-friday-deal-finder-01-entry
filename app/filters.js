import { verdicts } from './verdicts.js';

export function discountPercent(deal) {
  return Math.round((1 - deal.salePrice / deal.listPrice) * 100);
}

export function applyFilters(deals, { query = '', category = 'all', store = 'all', minDiscount = 0 } = {}) {
  const term = query.trim().toLowerCase();
  return deals.filter(deal => {
    const matchesQuery = !term || `${deal.product} ${deal.store}`.toLowerCase().includes(term);
    return matchesQuery && (category === 'all' || deal.category === category) && (store === 'all' || deal.store === store) && discountPercent(deal) >= Number(minDiscount);
  });
}

export function sortDeals(deals, sortKey = 'discount') {
  const copy = [...deals];
  const compareNewest = (a, b) => new Date(b.checkedAt).getTime() - new Date(a.checkedAt).getTime();
  const comparators = {
    discount: (a, b) => discountPercent(b) - discountPercent(a) || compareNewest(a, b),
    price: (a, b) => a.salePrice - b.salePrice || discountPercent(b) - discountPercent(a),
    verdict: (a, b) => (verdicts[a.verdict]?.order ?? 9) - (verdicts[b.verdict]?.order ?? 9) || discountPercent(b) - discountPercent(a),
    newest: compareNewest
  };
  return copy.sort(comparators[sortKey] ?? comparators.discount);
}

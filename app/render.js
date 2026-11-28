import { categories, deals, stores } from './data.js';
import { applyFilters, discountPercent, sortDeals } from './filters.js';
import { getVerdict } from './verdicts.js';

const categoryMarks = { TVs: 'V', Phones: 'P', Headphones: 'A', Gaming: 'G', Streaming: 'S', 'Smart Home': 'H', Tablets: 'T', Laptops: 'L', Wearables: 'W', Kitchen: 'K', Vacuums: 'V' };
const money = amount => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount);
const escapeHtml = value => String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);

export function renderHero() {
  const biggestDrop = Math.max(...deals.map(discountPercent));
  document.querySelector('#stat-deals').textContent = deals.length;
  document.querySelector('#stat-stores').textContent = stores.length;
  document.querySelector('#stat-discount').textContent = `${biggestDrop}%`;
  document.querySelector('#stat-checked').textContent = '28 Nov 2026';
  document.querySelector('.aside-foot').textContent = `${deals.length} deals · ${categories.length} categories`;
}

export function renderControls() {
  const categoryHolder = document.querySelector('#categories');
  categoryHolder.innerHTML = ['All', ...categories].map(category => `<button class="category-chip${category === 'All' ? ' active' : ''}" type="button" data-category="${escapeHtml(category === 'All' ? 'all' : category)}">${escapeHtml(category)}</button>`).join('');
  const storeSelect = document.querySelector('#store-filter');
  storeSelect.innerHTML = '<option value="all">All stores</option>' + stores.map(store => `<option value="${escapeHtml(store)}">${escapeHtml(store)}</option>`).join('');
}

function cardMarkup(deal) {
  const verdict = getVerdict(deal);
  const percent = discountPercent(deal);
  return `<article class="deal-card" data-deal-id="${escapeHtml(deal.id)}" tabindex="0" role="link" aria-label="View details for ${escapeHtml(deal.product)}">
    <div class="card-visual"><span class="visual-grid" aria-hidden="true"></span><span class="category-glyph">${escapeHtml(categoryMarks[deal.category] ?? deal.category[0])}</span><span class="visual-label">${escapeHtml(deal.category.toUpperCase())} / 2026</span><span class="discount-badge">−${percent}%</span></div>
    <div class="card-body"><div class="card-tags"><span class="store-badge">${escapeHtml(deal.store)}</span><span class="category-tag">${escapeHtml(deal.category)}</span></div>
      <h3 class="product-name">${escapeHtml(deal.product)}</h3>
      <div class="price-row"><strong class="sale-price">${money(deal.salePrice)}</strong><span class="list-price">${money(deal.listPrice)}</span></div>
      <div class="verdict-row"><span class="verdict-badge ${verdict.className}">${verdict.label}</span><span class="savings-copy">Save ${money(deal.listPrice - deal.salePrice)}</span></div>
      <p class="evidence">${escapeHtml(deal.verdictNote)}</p>
      <p class="checked-line">Checked ${escapeHtml(deal.checkedAt)} <span>·</span> Source: ${escapeHtml(deal.source)}</p>
      <a class="deal-link" href="${escapeHtml(deal.url)}" target="_blank" rel="noopener">View deal at ${escapeHtml(deal.store)} <span aria-hidden="true">↗</span></a>
    </div></article>`;
}

export function renderGrid(state) {
  const matching = sortDeals(applyFilters(deals, state), state.sort);
  const grid = document.querySelector('#deal-grid');
  const empty = document.querySelector('#empty-state');
  document.querySelector('#result-count').textContent = `Showing ${matching.length} of ${deals.length} deals`;
  grid.innerHTML = matching.map(cardMarkup).join('');
  grid.hidden = matching.length === 0;
  empty.hidden = matching.length !== 0;
  return matching;
}

export function renderDetail(deal) {
  if (!deal) return;
  const verdict = getVerdict(deal);
  const detail = document.querySelector('#detail-view');
  detail.innerHTML = `<a class="back-link" href="#/">← Back to all deals</a><article class="detail-card">
    <div class="detail-art"><span class="detail-art-kicker">DEALHUNT / ${escapeHtml(deal.category.toUpperCase())}</span><span class="detail-art-letter">${escapeHtml(categoryMarks[deal.category] ?? deal.category[0])}</span><span class="detail-art-edition">BLACK FRIDAY<br>PRICE DROP</span><span class="discount-badge">−${discountPercent(deal)}%</span></div>
    <div class="detail-content"><div class="card-tags"><span class="store-badge">${escapeHtml(deal.store)}</span><span class="category-tag">${escapeHtml(deal.category)}</span></div><h2>${escapeHtml(deal.product)}</h2><div class="detail-prices"><div><span class="price-caption">TODAY'S PRICE</span><strong class="sale-price">${money(deal.salePrice)}</strong></div><div><span class="price-caption">REGULAR PRICE</span><span class="list-price">${money(deal.listPrice)}</span></div><span class="saving-pill">Save ${money(deal.listPrice - deal.salePrice)}</span></div><div class="detail-verdict"><span class="verdict-badge ${verdict.className}">${verdict.label}</span><p>${escapeHtml(deal.verdictNote)}</p></div><dl class="detail-facts"><div><dt>PRICE CHECKED</dt><dd>${escapeHtml(deal.checkedAt)}</dd></div><div><dt>PRICE SOURCE</dt><dd>${escapeHtml(deal.source)}</dd></div></dl><a class="detail-cta" href="${escapeHtml(deal.url)}" target="_blank" rel="noopener">View deal at ${escapeHtml(deal.store)} <span aria-hidden="true">↗</span></a></div>
    </article>`;
}

export function showRoute() {
  const match = location.hash.match(/^#\/deal\/([^/]+)$/);
  const deal = match && deals.find(item => item.id === decodeURIComponent(match[1]));
  const isDetail = Boolean(deal);
  document.querySelector('.finder').hidden = isDetail;
  document.querySelector('#detail-view').hidden = !isDetail;
  if (isDetail) {
    renderDetail(deal);
    window.scrollTo(0, 0);
  }
  return isDetail;
}

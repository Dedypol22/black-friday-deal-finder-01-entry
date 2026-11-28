import { deals } from './data.js';
import { renderControls, renderGrid, renderHero, showRoute } from './render.js';
import { getShotPreset } from './shots.js';

const controls = {
  query: document.querySelector('#search'),
  store: document.querySelector('#store-filter'),
  minDiscount: document.querySelector('#discount-filter'),
  sort: document.querySelector('#sort-filter')
};
const state = { query: '', category: 'all', store: 'all', minDiscount: '0', sort: 'discount' };

function updateGrid() {
  renderGrid(state);
}

function clearFilters() {
  state.query = '';
  state.category = 'all';
  state.store = 'all';
  state.minDiscount = '0';
  state.sort = 'discount';
  controls.query.value = '';
  controls.store.value = 'all';
  controls.minDiscount.value = '0';
  controls.sort.value = 'discount';
  document.querySelectorAll('.category-chip').forEach(chip => chip.classList.toggle('active', chip.dataset.category === 'all'));
  updateGrid();
}

function setShotState() {
  const preset = getShotPreset(location.search);
  if (preset.minDiscount) {
    state.minDiscount = preset.minDiscount;
    controls.minDiscount.value = preset.minDiscount;
  }
  if (preset.sort) {
    state.sort = preset.sort;
    controls.sort.value = preset.sort;
  }
  if (preset.detail) location.hash = `#/deal/${preset.detail}`;
}

renderHero();
renderControls();
setShotState();
updateGrid();

document.querySelector('#categories').addEventListener('click', event => {
  const chip = event.target.closest('[data-category]');
  if (!chip) return;
  state.category = chip.dataset.category;
  document.querySelectorAll('.category-chip').forEach(item => item.classList.toggle('active', item === chip));
  updateGrid();
});

controls.query.addEventListener('input', () => { state.query = controls.query.value; updateGrid(); });
controls.store.addEventListener('change', () => { state.store = controls.store.value; updateGrid(); });
controls.minDiscount.addEventListener('change', () => { state.minDiscount = controls.minDiscount.value; updateGrid(); });
controls.sort.addEventListener('change', () => { state.sort = controls.sort.value; updateGrid(); });
document.querySelector('#clear-filters').addEventListener('click', clearFilters);
document.querySelector('#empty-clear').addEventListener('click', clearFilters);

document.querySelector('#deal-grid').addEventListener('click', event => {
  const card = event.target.closest('[data-deal-id]');
  if (card && !event.target.closest('a')) location.hash = `#/deal/${card.dataset.dealId}`;
});
document.querySelector('#deal-grid').addEventListener('keydown', event => {
  const card = event.target.closest('[data-deal-id]');
  if (card && (event.key === 'Enter' || event.key === ' ')) {
    event.preventDefault();
    location.hash = `#/deal/${card.dataset.dealId}`;
  }
});
window.addEventListener('hashchange', () => {
  const opened = showRoute();
  if (!opened && location.hash.startsWith('#/deal/')) location.hash = '#/';
});

showRoute();
requestAnimationFrame(() => requestAnimationFrame(() => {
  setTimeout(() => { window.__shotReady = true; }, 80);
}));

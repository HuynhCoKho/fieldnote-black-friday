import deals from './deals.mjs';
import { filterAndSort, summarizeDeals } from './logic.mjs';
import { artwork } from './artwork.mjs';

const money = (value) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(value);
const dateTime = (value) => new Intl.DateTimeFormat('en-GB', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit', timeZone: 'UTC', hour12: false }).format(new Date(value)) + ' UTC';
const escapeHtml = (text) => String(text).replace(/[&<>"']/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);
const grid = document.getElementById('deal-grid');
const form = document.getElementById('filters');
const resultCount = document.getElementById('result-count');
const empty = document.getElementById('empty-state');
const controls = { query: document.getElementById('search'), category: document.getElementById('category'), store: document.getElementById('store'), minDiscount: document.getElementById('min-discount'), sort: document.getElementById('sort') };
let saved = new Set();
try { saved = new Set(JSON.parse(localStorage.getItem('fieldnote-saved') || '[]')); } catch { /* Works when storage is disabled. */ }

for (const [key, values] of [['category', [...new Set(deals.map((deal) => deal.category))].sort()], ['store', [...new Set(deals.map((deal) => deal.store))].sort()]]) {
  controls[key].insertAdjacentHTML('beforeend', values.map((value) => `<option value="${escapeHtml(value)}">${escapeHtml(value)}</option>`).join(''));
}
const summary = summarizeDeals(deals);
document.getElementById('stat-count').textContent = summary.count;
document.getElementById('stat-best').textContent = money(summary.bestSaving).replace('.00', '');
document.getElementById('stat-stores').textContent = summary.stores;
document.getElementById('stat-updated').textContent = dateTime(summary.checkedAt);

function card(deal) {
  const comparator = deal.store === 'Best Buy' ? 'comparable value' : deal.store === 'Walmart' ? 'was price' : 'regular price';
  return `<article class="deal-card" data-id="${deal.id}">
    <div class="card-art"><span class="art-circle"></span><span class="discount-tag">${Math.round(deal.discountPct)}% off</span>${artwork(deal.illustration)}<button class="save-button" type="button" data-save="${deal.id}" aria-pressed="${saved.has(deal.id)}" aria-label="${saved.has(deal.id) ? 'Unsave' : 'Save'} ${escapeHtml(deal.product)}">${saved.has(deal.id) ? '♥' : '♡'}</button></div>
    <div class="card-body"><div class="card-topline"><span class="retailer">${escapeHtml(deal.store)}</span><span>${escapeHtml(deal.category)}</span></div>
    <h3>${escapeHtml(deal.brand)} ${escapeHtml(deal.product)}</h3><p class="card-model">${escapeHtml(deal.model)}</p>
    <div class="price-line"><span class="sale-price">${money(deal.salePrice)}</span><del class="regular-price" title="Retailer’s stated ${comparator}">${money(deal.regularPrice)}</del></div>
    <p class="save-label">Save ${money(deal.savings)} <span aria-hidden="true">/</span> vs. store’s ${comparator}</p>
    <div class="signal"><span class="signal-label ${deal.signal.tone}"><span class="signal-dot"></span>${deal.signal.label}</span><p>Retailer comparison. Price history unverified.</p></div>
    <div class="card-actions"><a class="shop-link" href="${escapeHtml(deal.productUrl)}" target="_blank" rel="noopener noreferrer">View at ${escapeHtml(deal.store)} <span aria-hidden="true">↗</span></a><button class="proof-button" type="button" data-proof="${deal.id}">Read the price check</button></div>
    <p class="check-time"><span aria-hidden="true">✓</span> Checked ${dateTime(deal.checkedAt)}</p></div>
  </article>`;
}
function render() {
  const filters = Object.fromEntries(Object.entries(controls).map(([name, input]) => [name, input.value]));
  const shown = filterAndSort(deals, filters);
  grid.innerHTML = shown.map(card).join('');
  resultCount.textContent = `${shown.length} of ${deals.length} checked deals`;
  empty.hidden = shown.length > 0;
  window.__shotReady = true;
}
function resetFilters() { form.reset(); render(); }
form.addEventListener('submit', (event) => event.preventDefault());
form.addEventListener('input', render);
form.addEventListener('change', render);
form.addEventListener('reset', () => setTimeout(render, 0));
document.getElementById('empty-reset').addEventListener('click', resetFilters);
const dialog = document.createElement('dialog');
dialog.className = 'evidence-dialog';
dialog.setAttribute('aria-labelledby', 'proof-title');
document.body.append(dialog);
let previousFocus;
function showProof(deal) {
  previousFocus = document.activeElement;
  dialog.innerHTML = `<div class="dialog-head"><div><p>FIELDNOTE / PRICE CHECK</p><h2 id="proof-title">The work behind the tag.</h2></div><button class="dialog-close" type="button" aria-label="Close price check">×</button></div>
    <div class="dialog-body"><h3 class="dialog-product">${escapeHtml(deal.brand)} ${escapeHtml(deal.product)}</h3><p class="dialog-variant">${escapeHtml(deal.model)} · ${escapeHtml(deal.store)}</p>
    <div class="proof-prices"><div><span>Sale price</span><strong>${money(deal.salePrice)}</strong></div><div><span>Store’s reference</span><strong>${money(deal.regularPrice)}</strong></div><div><span>Calculated saving</span><strong>${deal.discountPct}%</strong></div></div>
    <p>${escapeHtml(deal.sourceNote)}</p><div class="proof-note"><b>${deal.signal.label}</b>${escapeHtml(deal.signalNote)}</div><p><strong>Before you buy:</strong> ${escapeHtml(deal.condition)}</p>
    <div class="proof-links"><a href="${escapeHtml(deal.productUrl)}" target="_blank" rel="noopener noreferrer">Open product and current price ↗</a><a href="${escapeHtml(deal.sourceUrl)}" target="_blank" rel="noopener noreferrer">Retailer’s deal source ↗</a></div><p class="dialog-foot">Read at ${dateTime(deal.checkedAt)}. Prices in USD, before taxes and any shipping charges. This guide is a dated snapshot; the checkout price can change.</p></div>`;
  dialog.querySelector('.dialog-close').addEventListener('click', () => dialog.close());
  dialog.showModal();
}
dialog.addEventListener('close', () => previousFocus?.focus());
dialog.addEventListener('click', (event) => {
  if (event.target !== dialog) return;
  const bounds = dialog.getBoundingClientRect();
  if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
});
grid.addEventListener('click', (event) => {
  const proofButton = event.target.closest('[data-proof]');
  if (proofButton) { const deal = deals.find((entry) => entry.id === proofButton.dataset.proof); if (deal) showProof(deal); }
  const saveButton = event.target.closest('[data-save]');
  if (saveButton) {
    const id = saveButton.dataset.save;
    if (saved.has(id)) saved.delete(id); else saved.add(id);
    try { localStorage.setItem('fieldnote-saved', JSON.stringify([...saved])); } catch { /* Saving lasts for this visit when storage is unavailable. */ }
    saveButton.setAttribute('aria-pressed', String(saved.has(id)));
    saveButton.textContent = saved.has(id) ? '♥' : '♡';
    const deal = deals.find((entry) => entry.id === id);
    saveButton.setAttribute('aria-label', `${saved.has(id) ? 'Unsave' : 'Save'} ${deal.product}`);
  }
});
window.__shotReady = false;
render();

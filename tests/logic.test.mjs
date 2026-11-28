import test from 'node:test';
import assert from 'node:assert/strict';
import deals from '../app/deals.mjs';
import { calculateDiscount, filterAndSort, summarizeDeals } from '../app/logic.mjs';

test('discount arithmetic uses retailer current and regular prices', () => {
  assert.deepEqual(calculateDiscount(18.99, 29.99), { savings: 11, discountPct: 36.7 });
});

test('search matches product, brand, and store; filters compose', () => {
  const result = filterAndSort(deals, {
    query: 'beats', category: 'Audio', store: 'Target', minDiscount: 50, sort: 'discount'
  });
  assert.ok(result.length > 0);
  assert.ok(result.every((deal) => deal.brand.toLowerCase().includes('beats') || deal.product.toLowerCase().includes('beats')));
  assert.ok(result.every((deal) => deal.category === 'Audio' && deal.store === 'Target' && deal.discountPct >= 50));
});

test('reset filters returns every deal and preserves deterministic sort order', () => {
  const result = filterAndSort(deals, { sort: 'discount' });
  assert.equal(result.length, deals.length);
  assert.deepEqual(result.map((deal) => deal.discountPct), [...result.map((deal) => deal.discountPct)].sort((a, b) => b - a));
});

test('summary values are derived from the checked deal set', () => {
  const summary = summarizeDeals(deals);
  assert.equal(summary.count, deals.length);
  assert.ok(summary.stores > 0);
  assert.equal(summary.bestSaving, Math.max(...deals.map((deal) => deal.savings)));
});

test('each published deal has first-party price evidence and a product destination', () => {
  assert.ok(deals.length >= 8, 'show enough verified deals to make the finder useful');
  for (const deal of deals) {
    assert.ok(deal.productUrl.startsWith('https://'));
    assert.ok(deal.sourceUrl.startsWith('https://'));
    assert.ok(deal.checkedAt, `${deal.id} has a check time`);
    assert.ok(deal.salePrice > 0 && deal.regularPrice > deal.salePrice);
    assert.ok(deal.signal?.label && deal.signal?.basis);
  }
});

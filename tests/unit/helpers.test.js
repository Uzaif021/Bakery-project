import test from 'node:test';
import assert from 'node:assert/strict';
import {
  safeJsonParse,
  clamp,
  slugify,
  generateId,
  getTodayLocalDate,
  getLocalDateFromNow,
  parseDateOnly,
  formatDisplayDate,
  formatDisplayDateTime,
  debounce,
} from '../../src/utils/helpers.js';

test('slugify creates lowercase kebab-case slugs', () => {
  assert.equal(slugify('Chocolate Fudge Cake'), 'chocolate-fudge-cake');
  assert.equal(slugify('  Birthday & Party Cakes!  '), 'birthday-party-cakes');
  assert.equal(slugify("Chef's Special"), 'chefs-special');
  assert.equal(slugify('---'), '');
  assert.equal(slugify(null), '');
});

test('generateId uses the requested prefix and produces unique ids', () => {
  const ids = new Set();
  for (let i = 0; i < 50; i += 1) ids.add(generateId('prod'));
  assert.equal(ids.size, 50);
  ids.forEach((id) => assert.match(id, /^prod-[a-z0-9]+$/));
});

test('clamp keeps values in range', () => {
  assert.equal(clamp(5, 1, 10), 5);
  assert.equal(clamp(0, 1, 10), 1);
  assert.equal(clamp(99, 1, 10), 10);
  assert.equal(clamp('4', 1, 10), 4);
  assert.equal(clamp('abc', 1, 10), 1);
});

test('local date helpers avoid UTC shifting', () => {
  const d = new Date(2026, 11, 18, 23, 30, 0);
  assert.equal(getTodayLocalDate(d), '2026-12-18');
  const j = new Date(2026, 0, 5, 0, 30, 0);
  assert.equal(getTodayLocalDate(j), '2026-01-05');
  assert.match(getTodayLocalDate(), /^\d{4}-\d{2}-\d{2}$/);
  assert.match(getLocalDateFromNow(0), /^\d{4}-\d{2}-\d{2}$/);
  assert.match(getLocalDateFromNow(7), /^\d{4}-\d{2}-\d{2}$/);
  assert.notEqual(getLocalDateFromNow(1), getLocalDateFromNow(0));
});

test('parseDateOnly validates real calendar dates', () => {
  assert.ok(parseDateOnly('2026-12-18') instanceof Date);
  assert.equal(parseDateOnly('2026-02-30'), null);
  assert.equal(parseDateOnly('2026-13-01'), null);
  assert.equal(parseDateOnly('18-12-2026'), null);
  assert.equal(parseDateOnly(null), null);
});

test('display date formatting', () => {
  assert.equal(formatDisplayDate('2026-12-06'), 'Dec 6, 2026');
  assert.equal(formatDisplayDate('2026-01-05'), 'Jan 5, 2026');
  assert.equal(formatDisplayDate(''), '');
  assert.equal(formatDisplayDate('not-a-date'), 'not-a-date');

  const iso = new Date(2026, 11, 18, 14, 5, 0).toISOString();
  assert.equal(formatDisplayDateTime(iso), 'Dec 18, 2026 · 2:05 PM');
  const midnight = new Date(2026, 0, 1, 0, 0, 0).toISOString();
  assert.equal(formatDisplayDateTime(midnight), 'Jan 1, 2026 · 12:00 AM');
  assert.equal(formatDisplayDateTime(''), '');
});

test('safeJsonParse never throws', () => {
  assert.deepEqual(safeJsonParse('{"a":1}'), { ok: true, value: { a: 1 }, error: null });
  assert.equal(safeJsonParse('{bad').ok, false);
  assert.equal(safeJsonParse(undefined).ok, false);
});

test('debounce delays invocation and can be cancelled', async () => {
  let calls = 0;
  const fn = debounce(() => {
    calls += 1;
  }, 10);
  fn();
  fn();
  assert.equal(calls, 0);
  await new Promise((resolve) => setTimeout(resolve, 30));
  assert.equal(calls, 1);

  const fn2 = debounce(() => {
    calls += 1;
  }, 10);
  fn2();
  fn2.cancel();
  await new Promise((resolve) => setTimeout(resolve, 30));
  assert.equal(calls, 1);
});

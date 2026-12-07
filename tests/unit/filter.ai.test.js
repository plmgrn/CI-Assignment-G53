import filter from '../../src/filter.js';
import { describe, test, expect, vi } from 'vitest';
import { observe } from '../helpers/hostile-inputs.js'



const makeProducts = () => [
  { sku: 'MLK-001', name: 'Whole Milk 1L',     category: 'dairy',   price: 1.29, inStock: true,  quantity: 120, expiresInDays: 5,   vegan: false, allergens: ['milk'] },
  { sku: 'OAT-002', name: 'Oat Drink 1L',      category: 'dairy-alternative', price: 1.99, inStock: true,  quantity: 60,  expiresInDays: 90,  vegan: true,  allergens: [] },
  { sku: 'BAN-003', name: 'Bananas 1kg',       category: 'produce', price: 1.49, inStock: true,  quantity: 8,   expiresInDays: 2,   vegan: true,  allergens: [] },
  { sku: 'AVO-004', name: 'Avocado',           category: 'produce', price: 0.99, inStock: false, quantity: 0,   expiresInDays: 1,   vegan: true,  allergens: [] },
  { sku: 'BRD-005', name: 'Sourdough Loaf',    category: 'bakery',  price: 3.5,  inStock: true,  quantity: 1,   expiresInDays: 0,   vegan: true,  allergens: ['gluten'] },
  { sku: 'CHS-006', name: 'Aged Cheddar 200g', category: 'dairy',   price: 4.75, inStock: true,  quantity: 35,  expiresInDays: 45,  vegan: false, allergens: ['milk'] },
  { sku: 'RCE-007', name: 'Basmati Rice 5kg',  category: 'pantry',  price: 9.9,  inStock: false, quantity: 0,   expiresInDays: 365, vegan: true,  allergens: [] },
];

const skus = (items) => items.map((p) => p.sku);

describe('filter', () => {

  describe('Core behavior', () => {
    test('documented example - keeps only active users', () => {
      const users = [
        { user: 'barney', active: true },
        { user: 'fred', active: false },
      ];
      const result = filter(users, ({ active }) => active);
      expect(result).toEqual([{ user: 'barney', active: true }]);
    });

    test('some elements match - returns only in-stock products', () => {
      const result = filter(makeProducts(), (p) => p.inStock);
      expect(skus(result)).toEqual(['MLK-001', 'OAT-002', 'BAN-003', 'BRD-005', 'CHS-006']);
    });

    test('all elements match - returns all products', () => {
      const result = filter(makeProducts(), (p) => p.price > 0);
      expect(skus(result)).toEqual([
        'MLK-001', 'OAT-002', 'BAN-003', 'AVO-004', 'BRD-005', 'CHS-006', 'RCE-007',
      ]);
    });

    test('[BUG: no matching filter results] no element matches - returns an empty array', () => {
      const result = filter(makeProducts(), (p) => p.category === 'frozen');
      expect(result).toEqual([]);
    });

    test('exactly one element matches among many', () => {
      const result = filter(makeProducts(), (p) => p.sku === 'CHS-006');
      expect(skus(result)).toEqual(['CHS-006']);
    });

    test('multi-condition predicate - vegan, in stock and price <= 2.00', () => {
      const result = filter(makeProducts(), (p) => p.vegan && p.inStock && p.price <= 2);
      expect(skus(result)).toEqual(['OAT-002', 'BAN-003']);
    });

    test('result is an Array instance', () => {
      expect(Array.isArray(filter([1, 2, 3], (n) => n > 1))).toBe(true);
    });

    test('original relative order of elements is preserved', () => {
      const result = filter([5, 1, 4, 2, 3], (n) => n !== 2);
      expect(result).toEqual([5, 1, 4, 3]);
    });

    test('duplicate matching elements are all kept', () => {
      expect(filter([1, 1, 2, 2, 3], (n) => n < 3)).toEqual([1, 1, 2, 2]);
    });

    test('result holds the same object references as the input (no cloning)', () => {
      const products = makeProducts();
      const result = filter(products, (p) => p.sku === 'OAT-002');
      expect(result).toHaveLength(1);
      expect(result[0]).toBe(products[1]);
    });

    test('result contains original elements, not the predicate return values', () => {
      const result = filter(['milk', 'eggs'], () => 'yes');
      expect(result).toEqual(['milk', 'eggs']);
    });
  });

  describe('Predicate arguments', () => {
    test('predicate is invoked with (value, index, array) for each element', () => {
      const cart = ['apples', 'bread', 'cheese'];
      const spy = vi.fn(() => true);
      filter(cart, spy);

      expect(spy).toHaveBeenNthCalledWith(1, 'apples', 0, cart);
      expect(spy).toHaveBeenNthCalledWith(2, 'bread', 1, cart);
      expect(spy).toHaveBeenNthCalledWith(3, 'cheese', 2, cart);
    });

    test('the third argument is the very same array object that was passed in', () => {
      const cart = ['apples', 'bread'];
      const spy = vi.fn(() => true);
      filter(cart, spy);
      expect(spy.mock.calls[0][2]).toBe(cart);
      expect(spy.mock.calls[1][2]).toBe(cart);
    });

    test('predicate is called exactly once per element, even when the first one fails', () => {
      const spy = vi.fn(() => false);
      filter([10, 20, 30, 40], spy);
      expect(spy).toHaveBeenCalledTimes(4);
    });

    test('predicate is not called at all for an empty array', () => {
      const spy = vi.fn(() => true);
      filter([], spy);
      expect(spy).not.toHaveBeenCalled();
    });

    test('index argument can drive filtering - keep every second basket line (0, 2, 4)', () => {
      const lines = ['a', 'b', 'c', 'd', 'e'];
      expect(filter(lines, (_v, i) => i % 2 === 0)).toEqual(['a', 'c', 'e']);
    });

    test('array argument can drive filtering - remove duplicate SKUs added twice to a cart', () => {
      const cartSkus = ['MLK-001', 'BAN-003', 'MLK-001', 'BRD-005', 'BAN-003'];
      const result = filter(cartSkus, (sku, i, arr) => arr.indexOf(sku) === i);
      expect(result).toEqual(['MLK-001', 'BAN-003', 'BRD-005']);
    });

    test('predicate sees indexes of the ORIGINAL array, not of the result', () => {
      const seen = [];
      filter(['x', 'y', 'z'], (v, i) => {
        seen.push([v, i]);
        return v !== 'x';
      });
      expect(seen).toEqual([['x', 0], ['y', 1], ['z', 2]]);
    });
  });

  describe('New array and non-mutation', () => {
    test('returns a different array instance even when every element passes', () => {
      const input = [1, 2, 3];
      const result = filter(input, () => true);
      expect(result).toEqual([1, 2, 3]);
      expect(result).not.toBe(input);
    });

    test('[BUG: no matching filter results] returns a different array instance when nothing passes', () => {
      const input = [1, 2, 3];
      const result = filter(input, () => false);
      expect(result).toEqual([]);
      expect(result).not.toBe(input);
    });

    test('[BUG: no matching filter results] empty input produces a new empty array, not the same reference', () => {
      const input = [];
      const result = filter(input, () => true);
      expect(result).toEqual([]);
      expect(result).not.toBe(input);
    });

    test('original array is left unchanged (contrast with `remove`)', () => {
      const products = makeProducts();
      const snapshot = makeProducts();
      filter(products, (p) => p.inStock);
      expect(products).toEqual(snapshot);
      expect(products).toHaveLength(7);
    });

    test('modifying the result does not change the original array', () => {
      const products = makeProducts();
      const result = filter(products, (p) => p.inStock);
      result.push({ sku: 'NEW-999' });
      result.shift();
      expect(products).toHaveLength(7);
      expect(skus(products)[0]).toBe('MLK-001');
    });

    test('calling filter twice on the same input gives equal but independent results', () => {
      const products = makeProducts();
      const a = filter(products, (p) => p.inStock);
      const b = filter(products, (p) => p.inStock);
      expect(a).toEqual(b);
      expect(a).not.toBe(b);
    });
  });

  describe('Predicate results', () => {
    const truthyCases = [
      { id: '', label: 'true',                  value: true },
      { id: '', label: 'positive number 1',     value: 1 },
      { id: '', label: 'negative number -1',    value: -1 },
      { id: '', label: 'non-empty string',      value: 'yes' },
      { id: '', label: 'string "0"',            value: '0' },
      { id: '', label: 'string "false"',        value: 'false' },
      { id: '', label: 'empty array []',        value: [] },
      { id: '', label: 'empty object {}',       value: {} },
      { id: '', label: 'Infinity',              value: Infinity },
    ];

    test.each(truthyCases)('$id: predicate returning $label keeps the element', ({ value }) => {
      expect(filter(['milk'], () => value)).toEqual(['milk']);
    });

    const falsyCases = [
      { id: '', label: 'false',            value: false },
      { id: '', label: 'number 0',         value: 0 },
      { id: '', label: 'negative zero -0', value: -0 },
      { id: '', label: 'empty string ""',  value: '' },
      { id: '', label: 'null',             value: null },
      { id: '', label: 'undefined',        value: undefined },
      { id: '', label: 'NaN',              value: NaN },
    ];

    test.each(falsyCases)('[BUG: no matching filter results] $id: predicate returning $label drops the element', ({ value }) => {
      expect(filter(['milk'], () => value)).toEqual([]);
    });

    test('[BUG: no matching filter results] predicate with no return statement (undefined) drops every element', () => {
      expect(filter([1, 2, 3], () => {})).toEqual([]);
    });

    test('non-boolean truthy numbers work as a predicate - keep lines with quantity > 0', () => {
      const quantities = [0, 2, 0, 5, 1];
      expect(filter(quantities, (q) => q)).toEqual([2, 5, 1]);
    });

    test('coupon codes - blank codes (falsy) are removed, others are kept', () => {
      expect(filter(['SAVE10', '', 'FRESH5'], Boolean)).toEqual(['SAVE10', 'FRESH5']);
    });
  });

  describe('Element types', () => {
    test('numbers, including negative, zero, decimal and NaN', () => {
      expect(filter([-3, -1, 0, 1, 2.5, NaN], (n) => n > 0)).toEqual([1, 2.5]);
    });

    test('strings - product names longer than 5 characters', () => {
      expect(filter(['Bread', 'Bananas', 'Eggs', 'Avocado'], (s) => s.length > 5))
        .toEqual(['Bananas', 'Avocado']);
    });

    test('booleans with identity predicate', () => {
      expect(filter([true, false, true, false], (b) => b)).toEqual([true, true]);
    });

    test('null and undefined elements can be filtered out', () => {
      expect(filter([null, 'milk', undefined, 'eggs'], (v) => v != null)).toEqual(['milk', 'eggs']);
    });

    test('nested arrays as elements - non-empty bundles only', () => {
      expect(filter([[1], [], [2, 3]], (b) => b.length > 0)).toEqual([[1], [2, 3]]);
    });

    test('mixed-type array', () => {
      expect(filter([1, 'two', 3, 'four', true], (v) => typeof v === 'string'))
        .toEqual(['two', 'four']);
    });

    test('objects - predicate on a nested property', () => {
      const result = filter(makeProducts(), (p) => p.allergens.length === 0);
      expect(skus(result)).toEqual(['OAT-002', 'BAN-003', 'AVO-004', 'RCE-007']);
    });
  });

  describe('Filter properties', () => {
    test('filtering twice with the same predicate gives the same result (idempotence)', () => {
      const isFresh = (p) => p.expiresInDays > 2;
      const once = filter(makeProducts(), isFresh);
      const twice = filter(once, isFresh);
      expect(skus(twice)).toEqual(skus(once));
      expect(skus(once)).toEqual(['MLK-001', 'OAT-002', 'CHS-006', 'RCE-007']);
    });

    test('predicate and its negation partition the input (sizes add up)', () => {
      const products = makeProducts();
      const inStock = filter(products, (p) => p.inStock);
      const outOfStock = filter(products, (p) => !p.inStock);
      expect(inStock).toHaveLength(5);
      expect(outOfStock).toHaveLength(2);
      expect(inStock.length + outOfStock.length).toBe(products.length);
    });

    test('chaining filters equals one filter with the combined condition', () => {
      const chained = filter(filter(makeProducts(), (p) => p.inStock), (p) => p.category === 'dairy');
      const combined = filter(makeProducts(), (p) => p.inStock && p.category === 'dairy');
      expect(skus(chained)).toEqual(['MLK-001', 'CHS-006']);
      expect(skus(combined)).toEqual(['MLK-001', 'CHS-006']);
    });
  });

  describe('Boundary values', () => {
    describe('Array length', () => {
      test('[BUG: no matching filter results] length 0 - empty array returns []', () => {
        expect(filter([], () => true)).toEqual([]);
      });

      test('length 1, element matches', () => {
        expect(filter(['milk'], (s) => s === 'milk')).toEqual(['milk']);
      });

      test('[BUG: no matching filter results] length 1, element does not match', () => {
        expect(filter(['milk'], (s) => s === 'eggs')).toEqual([]);
      });

      test('length 2, only the first element matches', () => {
        expect(filter(['a', 'b'], (v) => v === 'a')).toEqual(['a']);
      });

      test('length 2, only the last element matches', () => {
        expect(filter(['a', 'b'], (v) => v === 'b')).toEqual(['b']);
      });

      test('large catalogue (10,000 items) - every even number is kept, count and ends verified', () => {
        const catalogue = Array.from({ length: 10000 }, (_, i) => i);
        const result = filter(catalogue, (n) => n % 2 === 0);
        expect(result).toHaveLength(5000);
        expect(result[0]).toBe(0);
        expect(result[4999]).toBe(9998);
      });
    });

    describe('Index boundaries', () => {
      test('only index 0 is kept', () => {
        expect(filter(['a', 'b', 'c'], (_v, i) => i === 0)).toEqual(['a']);
      });

      test('only the last index (length - 1) is kept', () => {
        expect(filter(['a', 'b', 'c'], (_v, i, arr) => i === arr.length - 1)).toEqual(['c']);
      });
    });

    describe('Business thresholds', () => {
      test('basket totals around the free-delivery threshold (49.99 / 50.00 / 50.01)', () => {
        const baskets = [49.99, 50.0, 50.01];
        expect(filter(baskets, (total) => total >= 50)).toEqual([50.0, 50.01]);
      });

      test('stock quantities around the low-stock limit (0 / 1 / 9 / 10 / 11)', () => {
        const quantities = [0, 1, 9, 10, 11];
        expect(filter(quantities, (q) => q >= 1 && q <= 10)).toEqual([1, 9, 10]);
      });

      test('expiry days around the "use soon" limit (0 / 1 / 2 / 3)', () => {
        const items = [
          { sku: 'A', expiresInDays: 0 },
          { sku: 'B', expiresInDays: 1 },
          { sku: 'C', expiresInDays: 2 },
          { sku: 'D', expiresInDays: 3 },
        ];
        const result = filter(items, (i) => i.expiresInDays <= 2);
        expect(skus(result)).toEqual(['A', 'B', 'C']);
      });

      test('price exactly equal to the budget limit is included (<= 1.99)', () => {
        const result = filter(makeProducts(), (p) => p.price <= 1.99);
        expect(skus(result)).toEqual(['MLK-001', 'OAT-002', 'BAN-003', 'AVO-004']);
      });
    });
  });

  describe('Error handling', () => {
    test('returns the same result for repeated calls with a null array', () => {
      const first = observe(() => filter(null, () => true))
      const second = observe(() => filter(null, () => true))

      expect(first).toEqual(second)
    });

    test('returns the same result for repeated calls with an undefined array', () => {
      const first = observe(() => filter(undefined, () => true))
      const second = observe(() => filter(undefined, () => true))

      expect(first).toEqual(second)
    });

    test('predicate is never called for a null array', () => {
      const spy = vi.fn(() => true);
      filter(null, spy);
      expect(spy).not.toHaveBeenCalled();
    });

    test('an error thrown by the predicate propagates to the caller', () => {
      expect(() => filter([1, 2, 3], () => { throw new Error('price lookup failed'); }))
        .toThrow('price lookup failed');
    });

    test('an error thrown for a later element still propagates and stops iteration', () => {
      const spy = vi.fn((v) => {
        if (v === 'BAD') throw new RangeError('corrupt SKU');
        return true;
      });
      expect(() => filter(['OK-1', 'BAD', 'OK-2'], spy)).toThrow(RangeError);
      expect(spy).toHaveBeenCalledTimes(2);
    });

    test('[BUG: no matching filter results] when no element satisfies a strict condition on bad data, result is [] and does not throw', () => {
      const badData = [{ price: NaN }, { price: undefined }, { price: null }];
      expect(filter(badData, (p) => p.price > 0)).toEqual([]);
    });
  });

  describe('Product scenarios', () => {
    test('product listing page - hide out-of-stock items', () => {
      const result = filter(makeProducts(), (p) => p.inStock);
      expect(skus(result)).not.toContain('AVO-004');
      expect(skus(result)).not.toContain('RCE-007');
      expect(result).toHaveLength(5);
    });

    test('category browsing - dairy aisle', () => {
      const result = filter(makeProducts(), (p) => p.category === 'dairy');
      expect(skus(result)).toEqual(['MLK-001', 'CHS-006']);
    });

    test('dietary filter - vegan products that are available', () => {
      const result = filter(makeProducts(), (p) => p.vegan && p.inStock);
      expect(skus(result)).toEqual(['OAT-002', 'BAN-003', 'BRD-005']);
    });

    test('allergen exclusion - remove everything containing milk', () => {
      const result = filter(makeProducts(), (p) => !p.allergens.includes('milk'));
      expect(skus(result)).toEqual(['OAT-002', 'BAN-003', 'AVO-004', 'BRD-005', 'RCE-007']);
    });

    test('markdown candidates - in-stock items expiring within 2 days', () => {
      const result = filter(makeProducts(), (p) => p.inStock && p.expiresInDays <= 2);
      expect(skus(result)).toEqual(['BAN-003', 'BRD-005']);
    });

    test('low-stock replenishment alert - in stock with 10 units or fewer', () => {
      const result = filter(makeProducts(), (p) => p.quantity > 0 && p.quantity <= 10);
      expect(skus(result)).toEqual(['BAN-003', 'BRD-005']);
    });

    test('budget filter - items priced at or below 2.00', () => {
      const result = filter(makeProducts(), (p) => p.price <= 2);
      expect(skus(result)).toEqual(['MLK-001', 'OAT-002', 'BAN-003', 'AVO-004']);
    });

    test('order management - only pending orders', () => {
      const orders = [
        { id: 'ORD-1', status: 'delivered' },
        { id: 'ORD-2', status: 'pending' },
        { id: 'ORD-3', status: 'cancelled' },
        { id: 'ORD-4', status: 'pending' },
      ];
      const result = filter(orders, (o) => o.status === 'pending');
      expect(result).toEqual([
        { id: 'ORD-2', status: 'pending' },
        { id: 'ORD-4', status: 'pending' },
      ]);
    });

    test('cart validation - lines with quantity 0 are removed', () => {
      const cart = [
        { sku: 'MLK-001', qty: 2 },
        { sku: 'BAN-003', qty: 0 },
        { sku: 'CHS-006', qty: 1 },
      ];
      expect(filter(cart, (line) => line.qty > 0)).toEqual([
        { sku: 'MLK-001', qty: 2 },
        { sku: 'CHS-006', qty: 1 },
      ]);
    });

    test('delivery slots - keep only slots with free capacity', () => {
      const slots = [
        { time: '08:00-10:00', capacity: 0 },
        { time: '10:00-12:00', capacity: 3 },
        { time: '12:00-14:00', capacity: 0 },
        { time: '14:00-16:00', capacity: 1 },
      ];
      const result = filter(slots, (s) => s.capacity > 0);
      expect(result.map((s) => s.time)).toEqual(['10:00-12:00', '14:00-16:00']);
    });

    test('search results - case-insensitive name match "milk"', () => {
      const names = ['Whole Milk 1L', 'Oat Drink 1L', 'Milk Chocolate', 'Rice'];
      const result = filter(names, (n) => n.toLowerCase().includes('milk'));
      expect(result).toEqual(['Whole Milk 1L', 'Milk Chocolate']);
    });

    test('filtering a product list leaves the catalogue unchanged for the next shopper', () => {
      const catalogue = makeProducts();
      const firstShopper = filter(catalogue, (p) => p.vegan);
      const secondShopper = filter(catalogue, (p) => !p.vegan);
      expect(skus(firstShopper)).toEqual(['OAT-002', 'BAN-003', 'AVO-004', 'BRD-005', 'RCE-007']);
      expect(skus(secondShopper)).toEqual(['MLK-001', 'CHS-006']);
      expect(catalogue).toHaveLength(7);
    });
  });
});
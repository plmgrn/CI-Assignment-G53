import filter from '../src/filter.js';
import { describe, test, expect, vi } from 'vitest';

/**
 * =====================================================================
 *  [AI-generated] filter  -  Black-box unit test suite (Vitest)
 * =====================================================================
 *
 * SPECIFICATION UNDER TEST (the only source of truth)
 *   filter(array, predicate)
 *   - Iterates over elements of `array`, returning an array of all elements
 *     for which `predicate` returns truthy.
 *   - predicate is invoked with (value, index, array).
 *   - Returns a NEW array (unlike `remove`, which mutates).
 *   - Example: filter(users, ({ active }) => active) => objects for ['barney']
 *
 * TEST ORACLE
 *   Expected values are derived by hand from the documented contract, never
 *   from running the implementation:
 *     O1. Result = every element e (in iteration order) where Boolean(predicate(e, i, array)) is true.
 *     O2. Result is a different array object from the input (new array).
 *     O3. The input array is not changed (documented contrast with `remove`).
 *     O4. predicate receives exactly (value, index, array).
 *     O5. Expected outputs are hard-coded literals, computed by hand from the
 *         fixture data (no re-implementation of filter inside the tests).
 *   The only computed oracles are the two "metamorphic" tests (FLT-070/071),
 *   which check relations that follow directly from O1.
 *
 * TECHNIQUES
 *   - Equivalence partitioning (EP): predicate outcomes (all/none/some match),
 *     truthy vs falsy return values, element data types, input array types.
 *   - Boundary value analysis (BVA): array length 0/1/2/large, first/last
 *     index, business thresholds (price, stock, expiry) at min-1/min/min+1.
 *   - Positive tests (valid inputs) and negative tests (empty / invalid input,
 *     throwing predicate).
 *
 * ASSUMPTIONS ABOUT UNDOCUMENTED BEHAVIOR  (tests tagged [ASSUMPTION])
 *   A1. Output order equals input order (docs say "all elements", not "in order").
 *   A2. Result contains the same element references (shallow, no cloning);
 *       implied by the example "objects for ['barney']".
 *   A3. predicate is called exactly once per element (no short-circuiting).
 *   A4. null / undefined `array` returns [] instead of throwing (lodash-style
 *       null safety). The docs only define behavior for Array input.
 *   A5. An exception thrown inside predicate propagates to the caller.
 *   A6. Duplicates are kept (no deduplication).
 *
 * NOT COVERED (behavior undocumented, deliberately not asserted):
 *   sparse arrays, array-like objects / strings, non-function predicates
 *   (e.g. property shorthand), `this` binding of predicate, async predicates,
 *   predicates that mutate the array during iteration.
 * =====================================================================
 */

// ---------------------------------------------------------------------
// Fixtures (fresh copy per call so tests cannot contaminate each other)
// ---------------------------------------------------------------------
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

// =====================================================================
describe('[AI-generated] filter', () => {

  // -------------------------------------------------------------------
  // 1. Core documented behavior - positive tests, equivalence partitions
  // -------------------------------------------------------------------
  describe('1. Core behavior (positive, EP on predicate outcome)', () => {
    test('FLT-001: documented example - keeps only active users', () => {
      const users = [
        { user: 'barney', active: true },
        { user: 'fred', active: false },
      ];
      const result = filter(users, ({ active }) => active);
      expect(result).toEqual([{ user: 'barney', active: true }]);
    });

    test('FLT-002: some elements match - returns only in-stock products', () => {
      const result = filter(makeProducts(), (p) => p.inStock);
      expect(skus(result)).toEqual(['MLK-001', 'OAT-002', 'BAN-003', 'BRD-005', 'CHS-006']);
    });

    test('FLT-003: all elements match - returns all products', () => {
      const result = filter(makeProducts(), (p) => p.price > 0);
      expect(skus(result)).toEqual([
        'MLK-001', 'OAT-002', 'BAN-003', 'AVO-004', 'BRD-005', 'CHS-006', 'RCE-007',
      ]);
    });

    test('FLT-004: no element matches - returns an empty array', () => {
      const result = filter(makeProducts(), (p) => p.category === 'frozen');
      expect(result).toEqual([]);
    });

    test('FLT-005: exactly one element matches among many', () => {
      const result = filter(makeProducts(), (p) => p.sku === 'CHS-006');
      expect(skus(result)).toEqual(['CHS-006']);
    });

    test('FLT-006: multi-condition predicate - vegan, in stock and price <= 2.00', () => {
      const result = filter(makeProducts(), (p) => p.vegan && p.inStock && p.price <= 2);
      expect(skus(result)).toEqual(['OAT-002', 'BAN-003']);
    });

    test('FLT-007: result is an Array instance', () => {
      expect(Array.isArray(filter([1, 2, 3], (n) => n > 1))).toBe(true);
    });

    test('FLT-008: [ASSUMPTION A1] original relative order of elements is preserved', () => {
      const result = filter([5, 1, 4, 2, 3], (n) => n !== 2);
      expect(result).toEqual([5, 1, 4, 3]);
    });

    test('FLT-009: [ASSUMPTION A6] duplicate matching elements are all kept', () => {
      expect(filter([1, 1, 2, 2, 3], (n) => n < 3)).toEqual([1, 1, 2, 2]);
    });

    test('FLT-010: [ASSUMPTION A2] result holds the same object references as the input (no cloning)', () => {
      const products = makeProducts();
      const result = filter(products, (p) => p.sku === 'OAT-002');
      expect(result).toHaveLength(1);
      expect(result[0]).toBe(products[1]);
    });

    test('FLT-011: result contains original elements, not the predicate return values', () => {
      const result = filter(['milk', 'eggs'], () => 'yes');
      expect(result).toEqual(['milk', 'eggs']);
    });
  });

  // -------------------------------------------------------------------
  // 2. Predicate invocation contract: (value, index, array)
  // -------------------------------------------------------------------
  describe('2. Predicate arguments', () => {
    test('FLT-020: predicate is invoked with (value, index, array) for each element', () => {
      const cart = ['apples', 'bread', 'cheese'];
      const spy = vi.fn(() => true);
      filter(cart, spy);

      expect(spy).toHaveBeenNthCalledWith(1, 'apples', 0, cart);
      expect(spy).toHaveBeenNthCalledWith(2, 'bread', 1, cart);
      expect(spy).toHaveBeenNthCalledWith(3, 'cheese', 2, cart);
    });

    test('FLT-021: the third argument is the very same array object that was passed in', () => {
      const cart = ['apples', 'bread'];
      const spy = vi.fn(() => true);
      filter(cart, spy);
      expect(spy.mock.calls[0][2]).toBe(cart);
      expect(spy.mock.calls[1][2]).toBe(cart);
    });

    test('FLT-022: [ASSUMPTION A3] predicate is called exactly once per element, even when the first one fails', () => {
      const spy = vi.fn(() => false);
      filter([10, 20, 30, 40], spy);
      expect(spy).toHaveBeenCalledTimes(4);
    });

    test('FLT-023: predicate is not called at all for an empty array', () => {
      const spy = vi.fn(() => true);
      filter([], spy);
      expect(spy).not.toHaveBeenCalled();
    });

    test('FLT-024: index argument can drive filtering - keep every second basket line (0, 2, 4)', () => {
      const lines = ['a', 'b', 'c', 'd', 'e'];
      expect(filter(lines, (_v, i) => i % 2 === 0)).toEqual(['a', 'c', 'e']);
    });

    test('FLT-025: array argument can drive filtering - remove duplicate SKUs added twice to a cart', () => {
      const cartSkus = ['MLK-001', 'BAN-003', 'MLK-001', 'BRD-005', 'BAN-003'];
      const result = filter(cartSkus, (sku, i, arr) => arr.indexOf(sku) === i);
      expect(result).toEqual(['MLK-001', 'BAN-003', 'BRD-005']);
    });

    test('FLT-026: predicate sees indexes of the ORIGINAL array, not of the result', () => {
      const seen = [];
      filter(['x', 'y', 'z'], (v, i) => {
        seen.push([v, i]);
        return v !== 'x';
      });
      expect(seen).toEqual([['x', 0], ['y', 1], ['z', 2]]);
    });
  });

  // -------------------------------------------------------------------
  // 3. "Returns a new array" / immutability
  // -------------------------------------------------------------------
  describe('3. New array and non-mutation', () => {
    test('FLT-030: returns a different array instance even when every element passes', () => {
      const input = [1, 2, 3];
      const result = filter(input, () => true);
      expect(result).toEqual([1, 2, 3]);
      expect(result).not.toBe(input);
    });

    test('FLT-031: returns a different array instance when nothing passes', () => {
      const input = [1, 2, 3];
      const result = filter(input, () => false);
      expect(result).toEqual([]);
      expect(result).not.toBe(input);
    });

    test('FLT-032: empty input produces a new empty array, not the same reference', () => {
      const input = [];
      const result = filter(input, () => true);
      expect(result).toEqual([]);
      expect(result).not.toBe(input);
    });

    test('FLT-033: original array is left unchanged (contrast with `remove`)', () => {
      const products = makeProducts();
      const snapshot = makeProducts();
      filter(products, (p) => p.inStock);
      expect(products).toEqual(snapshot);
      expect(products).toHaveLength(7);
    });

    test('FLT-034: modifying the result does not change the original array', () => {
      const products = makeProducts();
      const result = filter(products, (p) => p.inStock);
      result.push({ sku: 'NEW-999' });
      result.shift();
      expect(products).toHaveLength(7);
      expect(skus(products)[0]).toBe('MLK-001');
    });

    test('FLT-035: calling filter twice on the same input gives equal but independent results', () => {
      const products = makeProducts();
      const a = filter(products, (p) => p.inStock);
      const b = filter(products, (p) => p.inStock);
      expect(a).toEqual(b);
      expect(a).not.toBe(b);
    });
  });

  // -------------------------------------------------------------------
  // 4. EP on predicate return value: truthy vs falsy
  // -------------------------------------------------------------------
  describe('4. Truthy / falsy predicate results (EP)', () => {
    const truthyCases = [
      { id: 'FLT-040', label: 'true',                  value: true },
      { id: 'FLT-041', label: 'positive number 1',     value: 1 },
      { id: 'FLT-042', label: 'negative number -1',    value: -1 },
      { id: 'FLT-043', label: 'non-empty string',      value: 'yes' },
      { id: 'FLT-044', label: 'string "0"',            value: '0' },
      { id: 'FLT-045', label: 'string "false"',        value: 'false' },
      { id: 'FLT-046', label: 'empty array []',        value: [] },
      { id: 'FLT-047', label: 'empty object {}',       value: {} },
      { id: 'FLT-048', label: 'Infinity',              value: Infinity },
    ];

    test.each(truthyCases)('$id: predicate returning $label keeps the element', ({ value }) => {
      expect(filter(['milk'], () => value)).toEqual(['milk']);
    });

    const falsyCases = [
      { id: 'FLT-050', label: 'false',            value: false },
      { id: 'FLT-051', label: 'number 0',         value: 0 },
      { id: 'FLT-052', label: 'negative zero -0', value: -0 },
      { id: 'FLT-053', label: 'empty string ""',  value: '' },
      { id: 'FLT-054', label: 'null',             value: null },
      { id: 'FLT-055', label: 'undefined',        value: undefined },
      { id: 'FLT-056', label: 'NaN',              value: NaN },
    ];

    test.each(falsyCases)('$id: predicate returning $label drops the element', ({ value }) => {
      expect(filter(['milk'], () => value)).toEqual([]);
    });

    test('FLT-057: predicate with no return statement (undefined) drops every element', () => {
      expect(filter([1, 2, 3], () => {})).toEqual([]);
    });

    test('FLT-058: non-boolean truthy numbers work as a predicate - keep lines with quantity > 0', () => {
      const quantities = [0, 2, 0, 5, 1];
      expect(filter(quantities, (q) => q)).toEqual([2, 5, 1]);
    });

    test('FLT-059: coupon codes - blank codes (falsy) are removed, others are kept', () => {
      expect(filter(['SAVE10', '', 'FRESH5'], Boolean)).toEqual(['SAVE10', 'FRESH5']);
    });
  });

  // -------------------------------------------------------------------
  // 5. EP on element data types
  // -------------------------------------------------------------------
  describe('5. Element data types (EP)', () => {
    test('FLT-060: numbers, including negative, zero, decimal and NaN', () => {
      expect(filter([-3, -1, 0, 1, 2.5, NaN], (n) => n > 0)).toEqual([1, 2.5]);
    });

    test('FLT-061: strings - product names longer than 5 characters', () => {
      expect(filter(['Bread', 'Bananas', 'Eggs', 'Avocado'], (s) => s.length > 5))
        .toEqual(['Bananas', 'Avocado']);
    });

    test('FLT-062: booleans with identity predicate', () => {
      expect(filter([true, false, true, false], (b) => b)).toEqual([true, true]);
    });

    test('FLT-063: null and undefined elements can be filtered out', () => {
      expect(filter([null, 'milk', undefined, 'eggs'], (v) => v != null)).toEqual(['milk', 'eggs']);
    });

    test('FLT-064: nested arrays as elements - non-empty bundles only', () => {
      expect(filter([[1], [], [2, 3]], (b) => b.length > 0)).toEqual([[1], [2, 3]]);
    });

    test('FLT-065: mixed-type array', () => {
      expect(filter([1, 'two', 3, 'four', true], (v) => typeof v === 'string'))
        .toEqual(['two', 'four']);
    });

    test('FLT-066: objects - predicate on a nested property', () => {
      const result = filter(makeProducts(), (p) => p.allergens.length === 0);
      expect(skus(result)).toEqual(['OAT-002', 'BAN-003', 'AVO-004', 'RCE-007']);
    });
  });

  // -------------------------------------------------------------------
  // 6. Metamorphic checks derived directly from oracle O1
  // -------------------------------------------------------------------
  describe('6. Metamorphic properties', () => {
    test('FLT-070: filtering twice with the same predicate gives the same result (idempotence)', () => {
      const isFresh = (p) => p.expiresInDays > 2;
      const once = filter(makeProducts(), isFresh);
      const twice = filter(once, isFresh);
      expect(skus(twice)).toEqual(skus(once));
      expect(skus(once)).toEqual(['MLK-001', 'OAT-002', 'CHS-006', 'RCE-007']);
    });

    test('FLT-071: predicate and its negation partition the input (sizes add up)', () => {
      const products = makeProducts();
      const inStock = filter(products, (p) => p.inStock);
      const outOfStock = filter(products, (p) => !p.inStock);
      expect(inStock).toHaveLength(5);
      expect(outOfStock).toHaveLength(2);
      expect(inStock.length + outOfStock.length).toBe(products.length);
    });

    test('FLT-072: chaining filters equals one filter with the combined condition', () => {
      const chained = filter(filter(makeProducts(), (p) => p.inStock), (p) => p.category === 'dairy');
      const combined = filter(makeProducts(), (p) => p.inStock && p.category === 'dairy');
      expect(skus(chained)).toEqual(['MLK-001', 'CHS-006']);
      expect(skus(combined)).toEqual(['MLK-001', 'CHS-006']);
    });
  });

  // -------------------------------------------------------------------
  // 7. Boundary value analysis
  // -------------------------------------------------------------------
  describe('7. Boundary values (BVA)', () => {
    describe('7a. Array length', () => {
      test('FLT-080: length 0 - empty array returns []', () => {
        expect(filter([], () => true)).toEqual([]);
      });

      test('FLT-081: length 1, element matches', () => {
        expect(filter(['milk'], (s) => s === 'milk')).toEqual(['milk']);
      });

      test('FLT-082: length 1, element does not match', () => {
        expect(filter(['milk'], (s) => s === 'eggs')).toEqual([]);
      });

      test('FLT-083: length 2, only the first element matches', () => {
        expect(filter(['a', 'b'], (v) => v === 'a')).toEqual(['a']);
      });

      test('FLT-084: length 2, only the last element matches', () => {
        expect(filter(['a', 'b'], (v) => v === 'b')).toEqual(['b']);
      });

      test('FLT-085: large catalogue (10,000 items) - every even number is kept, count and ends verified', () => {
        const catalogue = Array.from({ length: 10000 }, (_, i) => i);
        const result = filter(catalogue, (n) => n % 2 === 0);
        expect(result).toHaveLength(5000);
        expect(result[0]).toBe(0);
        expect(result[4999]).toBe(9998);
      });
    });

    describe('7b. First / last index', () => {
      test('FLT-086: only index 0 is kept', () => {
        expect(filter(['a', 'b', 'c'], (_v, i) => i === 0)).toEqual(['a']);
      });

      test('FLT-087: only the last index (length - 1) is kept', () => {
        expect(filter(['a', 'b', 'c'], (_v, i, arr) => i === arr.length - 1)).toEqual(['c']);
      });
    });

    describe('7c. Business thresholds (min-1, min, min+1)', () => {
      // Free delivery when basket total >= 50.00
      test('FLT-090: basket totals around the free-delivery threshold (49.99 / 50.00 / 50.01)', () => {
        const baskets = [49.99, 50.0, 50.01];
        expect(filter(baskets, (total) => total >= 50)).toEqual([50.0, 50.01]);
      });

      // Low-stock alert when 1 <= quantity <= 10
      test('FLT-091: stock quantities around the low-stock limit (0 / 1 / 9 / 10 / 11)', () => {
        const quantities = [0, 1, 9, 10, 11];
        expect(filter(quantities, (q) => q >= 1 && q <= 10)).toEqual([1, 9, 10]);
      });

      // "Use soon" label when item expires within 2 days (inclusive)
      test('FLT-092: expiry days around the "use soon" limit (0 / 1 / 2 / 3)', () => {
        const items = [
          { sku: 'A', expiresInDays: 0 },
          { sku: 'B', expiresInDays: 1 },
          { sku: 'C', expiresInDays: 2 },
          { sku: 'D', expiresInDays: 3 },
        ];
        const result = filter(items, (i) => i.expiresInDays <= 2);
        expect(skus(result)).toEqual(['A', 'B', 'C']);
      });

      test('FLT-093: price exactly equal to the budget limit is included (<= 1.99)', () => {
        const result = filter(makeProducts(), (p) => p.price <= 1.99);
        expect(skus(result)).toEqual(['MLK-001', 'OAT-002', 'BAN-003', 'AVO-004']);
      });
    });
  });

  // -------------------------------------------------------------------
  // 8. Negative tests (invalid / abnormal inputs)
  // -------------------------------------------------------------------
  describe('8. Negative tests', () => {
    test('FLT-100: [ASSUMPTION A4] null array returns an empty array instead of throwing', () => {
      expect(filter(null, () => true)).toEqual([]);
    });

    test('FLT-101: [ASSUMPTION A4] undefined array returns an empty array instead of throwing', () => {
      expect(filter(undefined, () => true)).toEqual([]);
    });

    test('FLT-102: [ASSUMPTION A4] predicate is never called for a null array', () => {
      const spy = vi.fn(() => true);
      filter(null, spy);
      expect(spy).not.toHaveBeenCalled();
    });

    test('FLT-103: [ASSUMPTION A5] an error thrown by the predicate propagates to the caller', () => {
      expect(() => filter([1, 2, 3], () => { throw new Error('price lookup failed'); }))
        .toThrow('price lookup failed');
    });

    test('FLT-104: [ASSUMPTION A5] an error thrown for a later element still propagates and stops iteration', () => {
      const spy = vi.fn((v) => {
        if (v === 'BAD') throw new RangeError('corrupt SKU');
        return true;
      });
      expect(() => filter(['OK-1', 'BAD', 'OK-2'], spy)).toThrow(RangeError);
      expect(spy).toHaveBeenCalledTimes(2);
    });

    test('FLT-105: when no element satisfies a strict condition on bad data, result is [] and does not throw', () => {
      const badData = [{ price: NaN }, { price: undefined }, { price: null }];
      expect(filter(badData, (p) => p.price > 0)).toEqual([]);
    });
  });

  // -------------------------------------------------------------------
  // 9. Realistic grocery e-commerce scenarios
  // -------------------------------------------------------------------
  describe('9. Grocery e-commerce scenarios', () => {
    test('FLT-110: product listing page - hide out-of-stock items', () => {
      const result = filter(makeProducts(), (p) => p.inStock);
      expect(skus(result)).not.toContain('AVO-004');
      expect(skus(result)).not.toContain('RCE-007');
      expect(result).toHaveLength(5);
    });

    test('FLT-111: category browsing - dairy aisle', () => {
      const result = filter(makeProducts(), (p) => p.category === 'dairy');
      expect(skus(result)).toEqual(['MLK-001', 'CHS-006']);
    });

    test('FLT-112: dietary filter - vegan products that are available', () => {
      const result = filter(makeProducts(), (p) => p.vegan && p.inStock);
      expect(skus(result)).toEqual(['OAT-002', 'BAN-003', 'BRD-005']);
    });

    test('FLT-113: allergen exclusion - remove everything containing milk', () => {
      const result = filter(makeProducts(), (p) => !p.allergens.includes('milk'));
      expect(skus(result)).toEqual(['OAT-002', 'BAN-003', 'AVO-004', 'BRD-005', 'RCE-007']);
    });

    test('FLT-114: markdown candidates - in-stock items expiring within 2 days', () => {
      const result = filter(makeProducts(), (p) => p.inStock && p.expiresInDays <= 2);
      expect(skus(result)).toEqual(['BAN-003', 'BRD-005']);
    });

    test('FLT-115: low-stock replenishment alert - in stock with 10 units or fewer', () => {
      const result = filter(makeProducts(), (p) => p.quantity > 0 && p.quantity <= 10);
      expect(skus(result)).toEqual(['BAN-003', 'BRD-005']);
    });

    test('FLT-116: budget filter - items priced at or below 2.00', () => {
      const result = filter(makeProducts(), (p) => p.price <= 2);
      expect(skus(result)).toEqual(['MLK-001', 'OAT-002', 'BAN-003', 'AVO-004']);
    });

    test('FLT-117: order management - only pending orders', () => {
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

    test('FLT-118: cart validation - lines with quantity 0 are removed', () => {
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

    test('FLT-119: delivery slots - keep only slots with free capacity', () => {
      const slots = [
        { time: '08:00-10:00', capacity: 0 },
        { time: '10:00-12:00', capacity: 3 },
        { time: '12:00-14:00', capacity: 0 },
        { time: '14:00-16:00', capacity: 1 },
      ];
      const result = filter(slots, (s) => s.capacity > 0);
      expect(result.map((s) => s.time)).toEqual(['10:00-12:00', '14:00-16:00']);
    });

    test('FLT-120: search results - case-insensitive name match "milk"', () => {
      const names = ['Whole Milk 1L', 'Oat Drink 1L', 'Milk Chocolate', 'Rice'];
      const result = filter(names, (n) => n.toLowerCase().includes('milk'));
      expect(result).toEqual(['Whole Milk 1L', 'Milk Chocolate']);
    });

    test('FLT-121: filtering a product list leaves the catalogue unchanged for the next shopper', () => {
      const catalogue = makeProducts();
      const firstShopper = filter(catalogue, (p) => p.vegan);
      const secondShopper = filter(catalogue, (p) => !p.vegan);
      expect(skus(firstShopper)).toEqual(['OAT-002', 'BAN-003', 'AVO-004', 'BRD-005', 'RCE-007']);
      expect(skus(secondShopper)).toEqual(['MLK-001', 'CHS-006']);
      expect(catalogue).toHaveLength(7);
    });
  });
});
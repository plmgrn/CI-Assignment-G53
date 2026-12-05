import reduce from '../src/reduce.js'
import { describe, it, expect, vi } from 'vitest'

/* =============================================================================
 * [AI-generated] reduce  -  white-box unit test suite for src/reduce.js
 * =============================================================================
 *
 * UNIT UNDER TEST
 *   function reduce(collection, iteratee, accumulator) {
 *     const func = Array.isArray(collection) ? arrayReduce : baseReduce   // B1
 *     const initAccum = arguments.length < 3                              // B2
 *     return func(collection, iteratee, accumulator, initAccum, baseEach)
 *   }
 *
 * TEST ORACLE
 *   Expected results come ONLY from the documented behaviour (JSDoc + @example):
 *     O1. Result = accumulated value of running each element through `iteratee`,
 *         each call receiving the previous call's return value.
 *     O2. If `accumulator` is not given, the first element is the initial value
 *         (so the iteratee runs n-1 times; it never runs for 0 or 1 elements).
 *     O3. Iteratee arguments are (accumulator, value, index|key, collection).
 *     O4. Arrays and plain objects are accepted; object iteration order is
 *         "not guaranteed", so object tests never depend on key order.
 *     O5. @example 1: reduce([1, 2], (sum, n) => sum + n, 0)  => 3
 *         @example 2: grouping keys by value                    => { '1': ['a','c'], '2': ['b'] }
 *   Every expected value is hand-computed (see comments), never produced by
 *   running reduce. Money is held in integer cents to avoid float noise.
 *   Where the documentation is silent, the test is placed in the
 *   "UNDOCUMENTED BEHAVIOUR" group and the assumption is stated in its title.
 *   Files in .internal are never imported, mocked or tested directly; they are
 *   exercised only through reduce's public interface.
 *
 * BRANCH / CONDITION COVERAGE (from the source)
 *   B1: Array.isArray(collection)  TRUE -> arrayReduce | FALSE -> baseReduce
 *   B2: arguments.length < 3       TRUE -> initAccum    | FALSE -> accumulator supplied
 *   Combinations: (T,T) RD-BR-02 | (T,F) RD-BR-01 | (F,T) RD-BR-04 | (F,F) RD-BR-03
 *   Edge of B2: an explicit `undefined` 3rd argument still makes
 *   arguments.length === 3 (accumulator "given"): RD-BR-05, RD-BR-06.
 *
 * EQUIVALENCE PARTITIONS (collection)
 *   P1 array: empty / one element / many      P2 plain object: empty / one / many
 *   P3 null or undefined                      P4 other primitives (number, boolean)
 *   P5 string, array-like, sparse array, inherited props (undocumented)
 *  EQUIVALENCE PARTITIONS (accumulator)
 *   Q1 omitted  Q2 truthy value  Q3 falsy-but-provided (0, '', false, null, undefined)
 *  EQUIVALENCE PARTITIONS (iteratee)
 *   R1 valid function  R2 function that throws  R3 non-function (null/undefined)
 *  BOUNDARIES: length 0 / 1 / 2 (the n-1 iteration rule changes between them),
 *   large input (10,000), zero quantity, empty cart.
 *
 * ASSUMPTIONS ABOUT UNDOCUMENTED BEHAVIOUR (each is flagged "ASSUMPTION" below)
 *   A1  null/undefined collection is tolerated: returns the accumulator, no throw.
 *   A2  Non-function iteratee throws TypeError when it has to be invoked, and
 *       is never touched when it does not (0 or 1 element without accumulator).
 *   A3  Primitive non-iterables (number, boolean) behave like an empty collection.
 *   A4  Strings are iterated character by character.
 *   A5  Array-like objects (numeric `length`) are iterated by index 0..length-1.
 *   A6  Sparse-array holes ARE visited (differs from native Array#reduce).
 *   A7  Only own enumerable properties of objects are visited.
 *   A8  A falsy iteratee return value (e.g. false) does not stop iteration.
 *   A9  reduce does not mutate the input collection.
 *   A10 Extra arguments beyond the third are ignored.
 *
 * Run (from project root): npx vitest run test/reduce.test.js
 * ========================================================================== */

// ---------- Grocery e-commerce fixtures (factories avoid cross-test mutation) ----------
const makeCart = () => [
  { sku: 'APL-001', name: 'Apples 1kg',    category: 'produce', priceCents: 349, qty: 2 }, // line = 698
  { sku: 'MLK-010', name: 'Whole Milk 1L', category: 'dairy',   priceCents: 129, qty: 3 }, // line = 387
  { sku: 'BRD-020', name: 'Rye Bread',     category: 'bakery',  priceCents: 459, qty: 1 }, // line = 459
  { sku: 'CHS-030', name: 'Cheddar 200g',  category: 'dairy',   priceCents: 599, qty: 1 }, // line = 599
]
// Cart total  = 698 + 387 + 459 + 599 = 2143 cents; total units = 2+3+1+1 = 7

const sumSpy = () => vi.fn((acc, v) => acc + v)

describe('[AI-generated] reduce', () => {
  // ===========================================================================
  describe('Branch coverage (B1 x B2)', () => {
    it('RD-BR-01: array + accumulator supplied -> starts from accumulator (10+1+2+3+4 = 20)', () => {
      expect(reduce([1, 2, 3, 4], (s, n) => s + n, 10)).toBe(20)
    })

    it('RD-BR-02: array + accumulator omitted -> first element is initial value (1+2+3+4 = 10)', () => {
      expect(reduce([1, 2, 3, 4], (s, n) => s + n)).toBe(10)
    })

    it('RD-BR-03: object + accumulator supplied -> starts from accumulator (10+1+2+3 = 16)', () => {
      expect(reduce({ a: 1, b: 2, c: 3 }, (s, n) => s + n, 10)).toBe(16)
    })

    it('RD-BR-04: object + accumulator omitted -> first value is initial value (sum 1+2+3 = 6)', () => {
      expect(reduce({ a: 1, b: 2, c: 3 }, (s, n) => s + n)).toBe(6)
    })

    it('RD-BR-05: array + explicit undefined accumulator counts as "given" (arguments.length === 3)', () => {
      const spy = vi.fn((acc, v) => (acc === undefined ? 0 : acc) + v)
      // Omitted accumulator would return 7 without calling the iteratee.
      expect(reduce([7], vi.fn())).toBe(7)
      // Explicit undefined: iteratee IS called once with (undefined, 7, 0, array).
      const arr = [7]
      expect(reduce(arr, spy, undefined)).toBe(7)
      expect(spy).toHaveBeenCalledTimes(1)
      expect(spy).toHaveBeenCalledWith(undefined, 7, 0, arr)
    })

    it('RD-BR-06: object + explicit undefined accumulator counts as "given"', () => {
      const obj = { a: 5 }
      const spy = vi.fn((acc, v) => (acc === undefined ? 0 : acc) + v)
      expect(reduce(obj, spy, undefined)).toBe(5)
      expect(spy).toHaveBeenCalledTimes(1)
      expect(spy).toHaveBeenCalledWith(undefined, 5, 'a', obj)
    })
  })

  // ===========================================================================
  describe('Positive tests - grocery e-commerce scenarios', () => {
    it('RD-POS-01: cart total in cents (documented @example 1 pattern, array + accumulator 0) = 2143', () => {
      const total = reduce(makeCart(), (sum, i) => sum + i.priceCents * i.qty, 0)
      expect(total).toBe(2143)
    })

    it('RD-POS-02: total number of units in the basket = 7', () => {
      expect(reduce(makeCart(), (n, i) => n + i.qty, 0)).toBe(7)
    })

    it('RD-POS-03: group SKUs by category (array -> object accumulator, input order preserved)', () => {
      const grouped = reduce(
        makeCart(),
        (acc, item) => {
          ;(acc[item.category] || (acc[item.category] = [])).push(item.sku)
          return acc
        },
        {}
      )
      expect(grouped).toEqual({
        produce: ['APL-001'],
        dairy: ['MLK-010', 'CHS-030'],
        bakery: ['BRD-020'],
      })
    })

    it('RD-POS-04: most expensive item with NO accumulator (first element seeds the comparison) = Cheddar', () => {
      const cart = makeCart()
      const priciest = reduce(cart, (max, i) => (i.priceCents > max.priceCents ? i : max))
      expect(priciest).toBe(cart[3]) // 599 cents, same object reference
    })

    it('RD-POS-05: build SKU -> product lookup table from the cart', () => {
      const cart = makeCart()
      const index = reduce(cart, (idx, i) => { idx[i.sku] = i; return idx }, {})
      expect(Object.keys(index).sort()).toEqual(['APL-001', 'BRD-020', 'CHS-030', 'MLK-010'])
      expect(index['MLK-010']).toBe(cart[1])
    })

    it('RD-POS-06: object collection - total units in stock across SKUs = 52', () => {
      const stock = { 'APL-001': 40, 'MLK-010': 0, 'BRD-020': 12 }
      expect(reduce(stock, (n, q) => n + q, 0)).toBe(52)
    })

    it('RD-POS-07: object collection - count of out-of-stock SKUs = 1', () => {
      const stock = { 'APL-001': 40, 'MLK-010': 0, 'BRD-020': 12 }
      expect(reduce(stock, (n, q) => (q === 0 ? n + 1 : n), 0)).toBe(1)
    })

    it('RD-POS-08: documented @example 2 - invert { a:1, b:2, c:1 } into value -> keys', () => {
      const result = reduce(
        { a: 1, b: 2, c: 1 },
        (res, value, key) => {
          ;(res[value] || (res[value] = [])).push(key)
          return res
        },
        {}
      )
      // Iteration order is documented as "not guaranteed": sort before comparing.
      expect(Object.keys(result).sort()).toEqual(['1', '2'])
      expect([...result[1]].sort()).toEqual(['a', 'c'])
      expect(result[2]).toEqual(['b'])
    })

    it('RD-POS-09: sequential percentage discounts - 10000c -> -10% -> -5% = 8550 (accumulator threads through)', () => {
      // 10000*90/100 = 9000 ; 9000*95/100 = 8550  (integer math, no float error)
      const discounted = reduce(
        [10, 5],
        (price, pct) => Math.round((price * (100 - pct)) / 100),
        10000
      )
      expect(discounted).toBe(8550)
    })

    it('RD-POS-10: nested reduce - revenue across orders = 450 + 1500 = 1950', () => {
      const orders = [
        [{ priceCents: 100, qty: 2 }, { priceCents: 250, qty: 1 }], // 450
        [{ priceCents: 500, qty: 3 }],                              // 1500
      ]
      const revenue = reduce(
        orders,
        (sum, lines) => sum + reduce(lines, (s, l) => s + l.priceCents * l.qty, 0),
        0
      )
      expect(revenue).toBe(1950)
    })

    it('RD-POS-11: documented @example 1 - reduce([1, 2], (sum, n) => sum + n, 0) = 3', () => {
      expect(reduce([1, 2], (sum, n) => sum + n, 0)).toBe(3)
    })

    it('RD-POS-12: sum of unit prices with NO accumulator = 349+129+459+599 = 1536', () => {
      const prices = makeCart().map(i => i.priceCents)
      expect(reduce(prices, (a, b) => a + b)).toBe(1536)
    })
  })

  // ===========================================================================
  describe('Iteratee argument contract (documented: accumulator, value, index|key, collection)', () => {
    it('RD-ARG-01: array + accumulator -> calls receive (acc, value, 0-based index, same array)', () => {
      const arr = ['a', 'b']
      const spy = vi.fn((acc, v) => acc + v)
      expect(reduce(arr, spy, '')).toBe('ab')
      expect(spy).toHaveBeenCalledTimes(2)
      expect(spy.mock.calls[0]).toEqual(['', 'a', 0, arr])
      expect(spy.mock.calls[1]).toEqual(['a', 'b', 1, arr])
      expect(spy.mock.calls[0][3]).toBe(arr)
    })

    it('RD-ARG-02: array, no accumulator -> first call is (arr[0], arr[1], 1, arr); n-1 calls in total', () => {
      const arr = [10, 20, 30]
      const spy = sumSpy()
      expect(reduce(arr, spy)).toBe(60)
      expect(spy).toHaveBeenCalledTimes(2)
      expect(spy.mock.calls[0]).toEqual([10, 20, 1, arr])
      expect(spy.mock.calls[1]).toEqual([30, 30, 2, arr])
    })

    it('RD-ARG-03: object + accumulator -> every call gets (acc, value, key, same object); n calls', () => {
      const obj = { a: 1, b: 2, c: 3 }
      const spy = sumSpy()
      expect(reduce(obj, spy, 100)).toBe(106)
      expect(spy).toHaveBeenCalledTimes(3)
      expect(spy.mock.calls[0][0]).toBe(100)
      const seen = spy.mock.calls.map(([, v, k]) => [k, v]).sort()
      expect(seen).toEqual([['a', 1], ['b', 2], ['c', 3]])
      spy.mock.calls.forEach(call => expect(call[3]).toBe(obj))
    })

    it('RD-ARG-04: object, no accumulator -> n-1 calls; first visited value is consumed as the seed', () => {
      const obj = { a: 1, b: 2, c: 3 }
      const spy = sumSpy()
      expect(reduce(obj, spy)).toBe(6)
      expect(spy).toHaveBeenCalledTimes(2)
      const keys = spy.mock.calls.map(c => c[2])
      expect(new Set(keys).size).toBe(2)
      keys.forEach(k => expect(['a', 'b', 'c']).toContain(k))
      spy.mock.calls.forEach(call => expect(call[3]).toBe(obj))
    })

    it('RD-ARG-05: iteratee runs exactly length times for a 4-item cart with an accumulator', () => {
      const spy = vi.fn((sum, i) => sum + i.qty)
      reduce(makeCart(), spy, 0)
      expect(spy).toHaveBeenCalledTimes(4)
    })

    it('RD-ARG-06: return value of each call becomes the next accumulator ([1,2,3] doubled -> [2,4,6])', () => {
      expect(reduce([1, 2, 3], (acc, n) => [...acc, n * 2], [])).toEqual([2, 4, 6])
    })

    it('RD-ARG-07: an iteratee returning undefined makes the next accumulator undefined; final result undefined', () => {
      const spy = vi.fn(() => undefined)
      expect(reduce([1, 2, 3], spy, 0)).toBeUndefined()
      expect(spy).toHaveBeenCalledTimes(3)
      expect(spy.mock.calls[1][0]).toBeUndefined()
      expect(spy.mock.calls[2][0]).toBeUndefined()
    })
  })

  // ===========================================================================
  describe('Boundary value analysis & equivalence partitioning', () => {
    // ---- arrays: length 0 / 1 / 2 ----
    it('RD-BVA-01: empty array, no accumulator -> undefined; iteratee never called', () => {
      const spy = vi.fn()
      expect(reduce([], spy)).toBeUndefined()
      expect(spy).not.toHaveBeenCalled()
    })

    it('RD-BVA-02: empty array + accumulator -> returns that same accumulator reference; iteratee never called', () => {
      const spy = vi.fn()
      const acc = { total: 0 }
      expect(reduce([], spy, acc)).toBe(acc)
      expect(spy).not.toHaveBeenCalled()
    })

    it('RD-BVA-03: single-element array, no accumulator -> that element; iteratee never called', () => {
      const spy = vi.fn()
      const only = { sku: 'APL-001' }
      expect(reduce([only], spy)).toBe(only)
      expect(spy).not.toHaveBeenCalled()
    })

    it('RD-BVA-04: single-element array + accumulator -> iteratee called once with (acc, el, 0, array)', () => {
      const arr = [5]
      const spy = sumSpy()
      expect(reduce(arr, spy, 1)).toBe(6)
      expect(spy).toHaveBeenCalledTimes(1)
      expect(spy).toHaveBeenCalledWith(1, 5, 0, arr)
    })

    it('RD-BVA-05: two-element array, no accumulator -> iteratee called exactly once (min length that invokes it)', () => {
      const spy = sumSpy()
      expect(reduce([3, 4], spy)).toBe(7)
      expect(spy).toHaveBeenCalledTimes(1)
    })

    it('RD-BVA-06: two-element array + accumulator -> iteratee called twice', () => {
      const spy = sumSpy()
      expect(reduce([3, 4], spy, 0)).toBe(7)
      expect(spy).toHaveBeenCalledTimes(2)
    })

    // ---- objects: size 0 / 1 / 2 ----
    it('RD-BVA-07: empty object, no accumulator -> undefined; iteratee never called', () => {
      const spy = vi.fn()
      expect(reduce({}, spy)).toBeUndefined()
      expect(spy).not.toHaveBeenCalled()
    })

    it('RD-BVA-08: empty object + accumulator -> same accumulator reference; iteratee never called', () => {
      const spy = vi.fn()
      const acc = []
      expect(reduce({}, spy, acc)).toBe(acc)
      expect(spy).not.toHaveBeenCalled()
    })

    it('RD-BVA-09: single-property object, no accumulator -> that value; iteratee never called', () => {
      const spy = vi.fn()
      expect(reduce({ 'MLK-010': 12 }, spy)).toBe(12)
      expect(spy).not.toHaveBeenCalled()
    })

    it('RD-BVA-10: single-property object + accumulator -> iteratee called once with the key', () => {
      const obj = { 'MLK-010': 12 }
      const spy = sumSpy()
      expect(reduce(obj, spy, 8)).toBe(20)
      expect(spy).toHaveBeenCalledTimes(1)
      expect(spy).toHaveBeenCalledWith(8, 12, 'MLK-010', obj)
    })

    it('RD-BVA-11: two-property object, no accumulator -> iteratee called exactly once', () => {
      const spy = sumSpy()
      expect(reduce({ a: 3, b: 4 }, spy)).toBe(7)
      expect(spy).toHaveBeenCalledTimes(1)
    })

    // ---- falsy-but-provided accumulators (partition Q3) ----
    it.each([
      ['a', 'zero', 0],
      ['b', 'empty string', ''],
      ['c', 'false', false],
      ['d', 'null', null],
    ])('RD-BVA-12%s: falsy accumulator (%s) is treated as provided, not omitted', (_id, _label, falsy) => {
      const arr = [5, 6]
      const spy = vi.fn(acc => acc) // identity: result must be the same falsy value
      expect(reduce(arr, spy, falsy)).toBe(falsy)
      expect(spy).toHaveBeenCalledTimes(2) // 2 calls => first element was NOT consumed as seed
      expect(spy.mock.calls[0][0]).toBe(falsy)
      expect(spy.mock.calls[0][1]).toBe(5)
    })

    // ---- size / realistic limits ----
    it('RD-BVA-13: large collection (10,000 items) -> sum 1..10000 = 50,005,000', () => {
      const big = Array.from({ length: 10000 }, (_, i) => i + 1)
      expect(reduce(big, (s, n) => s + n, 0)).toBe(50005000)
    })

    it('RD-BVA-14: empty cart total = 0 (accumulator returned unchanged)', () => {
      expect(reduce([], (sum, i) => sum + i.priceCents * i.qty, 0)).toBe(0)
    })

    it('RD-BVA-15: line item with quantity 0 contributes 0 (boundary of valid qty)', () => {
      const lines = [{ priceCents: 349, qty: 0 }]
      expect(reduce(lines, (sum, i) => sum + i.priceCents * i.qty, 0)).toBe(0)
    })

    it('RD-BVA-16: returned object is the same reference as the (mutated) accumulator, as in the documented example', () => {
      const acc = {}
      const result = reduce(['x', 'y'], (a, k, i) => { a[k] = i; return a }, acc)
      expect(result).toBe(acc)
      expect(result).toEqual({ x: 0, y: 1 })
    })
  })

  // ===========================================================================
  describe('Negative tests', () => {
    it('RD-NEG-01: ASSUMPTION A1 - null collection + accumulator -> accumulator returned, iteratee not called', () => {
      const spy = vi.fn()
      expect(reduce(null, spy, 42)).toBe(42)
      expect(spy).not.toHaveBeenCalled()
    })

    it('RD-NEG-02: ASSUMPTION A1 - undefined collection + accumulator -> accumulator returned', () => {
      const spy = vi.fn()
      expect(reduce(undefined, spy, 'start')).toBe('start')
      expect(spy).not.toHaveBeenCalled()
    })

    it('RD-NEG-03: ASSUMPTION A1 - null collection, no accumulator -> undefined (nothing to seed from)', () => {
      expect(reduce(null, vi.fn())).toBeUndefined()
    })

    it('RD-NEG-04: ASSUMPTION A2 - null iteratee on a multi-element array -> TypeError', () => {
      expect(() => reduce([1, 2, 3], null, 0)).toThrow(TypeError)
    })

    it('RD-NEG-05: ASSUMPTION A2 - undefined iteratee on a non-empty object -> TypeError', () => {
      expect(() => reduce({ a: 1, b: 2 }, undefined, 0)).toThrow(TypeError)
    })

    it('RD-NEG-06: ASSUMPTION A2 - non-function iteratee is harmless when it never has to be invoked (1 element, no accumulator)', () => {
      expect(reduce([99], null)).toBe(99)
    })

    it('RD-NEG-07: ASSUMPTION A2 - non-function iteratee is harmless for an empty array with accumulator', () => {
      expect(reduce([], 'not-a-function', 5)).toBe(5)
    })

    it('RD-NEG-08: error thrown by the iteratee (invalid price) propagates and stops processing', () => {
      const lines = [
        { sku: 'APL-001', priceCents: 349, qty: 2 },
        { sku: 'XYZ-999', qty: 1 }, // missing price
        { sku: 'BRD-020', priceCents: 459, qty: 1 },
      ]
      const spy = vi.fn((sum, line) => {
        if (typeof line.priceCents !== 'number') throw new Error(`Invalid price for ${line.sku}`)
        return sum + line.priceCents * line.qty
      })
      expect(() => reduce(lines, spy, 0)).toThrow('Invalid price for XYZ-999')
      expect(spy).toHaveBeenCalledTimes(2) // third line never processed
    })

    it('RD-NEG-09: ASSUMPTION A3 - number and boolean collections behave like empty collections', () => {
      const spy = vi.fn()
      expect(reduce(42, spy, 'acc')).toBe('acc')
      expect(reduce(true, spy, 'acc')).toBe('acc')
      expect(spy).not.toHaveBeenCalled()
    })
  })

  // ===========================================================================
  describe('UNDOCUMENTED BEHAVIOUR (assumptions - verify against product intent)', () => {
    it('RD-ASM-01: A4 - string is iterated character by character ("milk" -> "MILK")', () => {
      expect(reduce('milk', (acc, ch) => acc + ch.toUpperCase(), '')).toBe('MILK')
    })

    it('RD-ASM-02: A5 - array-like object { length, 0.. } is iterated by index in ascending order', () => {
      const arrayLike = { length: 3, 0: 'a', 1: 'b', 2: 'c' }
      const indexes = []
      const result = reduce(arrayLike, (acc, v, i) => { indexes.push(i); return acc + v }, '')
      expect(result).toBe('abc')
      expect(indexes).toEqual([0, 1, 2])
    })

    it('RD-ASM-03: A5 hazard - a product-dimensions object with a numeric `length` key is treated as array-like', () => {
      // { length: 3, width: 2 } is walked as indexes 0..2; `width` is ignored.
      const dims = { length: 3, width: 2 }
      expect(reduce(dims, n => n + 1, 0)).toBe(3)
    })

    it('RD-ASM-04: A6 - holes in a sparse array are visited (3 visits, unlike native Array#reduce)', () => {
      // eslint-disable-next-line no-sparse-arrays
      const sparse = [1, , 3]
      expect(reduce(sparse, n => n + 1, 0)).toBe(3)
    })

    it('RD-ASM-05: A7 - inherited properties of an object are not iterated', () => {
      const proto = { inheritedSku: 100 }
      const obj = Object.create(proto)
      obj.ownSku = 5
      expect(reduce(obj, (sum, v) => sum + v, 0)).toBe(5)
    })

    it('RD-ASM-06: A8 - accumulator becoming false does not stop iteration (array: all-in-stock check)', () => {
      const spy = vi.fn((ok, inStock) => ok && inStock)
      expect(reduce([true, true, false, true], spy, true)).toBe(false)
      expect(spy).toHaveBeenCalledTimes(4)
    })

    it('RD-ASM-07: A8 - accumulator becoming false does not stop iteration (object collection)', () => {
      const spy = vi.fn((ok, inStock) => ok && inStock)
      expect(reduce({ a: true, b: false, c: true }, spy, true)).toBe(false)
      expect(spy).toHaveBeenCalledTimes(3)
    })

    it('RD-ASM-08: A9 - the input collection is not mutated when the iteratee is pure', () => {
      const cart = makeCart()
      const snapshot = JSON.parse(JSON.stringify(cart))
      reduce(cart, (sum, i) => sum + i.priceCents * i.qty, 0)
      expect(cart).toEqual(snapshot)
    })

    it('RD-ASM-09: A10 - an extra 4th argument is ignored', () => {
      expect(reduce([1, 2, 3], (s, n) => s + n, 0, 'ignored')).toBe(6)
    })
  })
})

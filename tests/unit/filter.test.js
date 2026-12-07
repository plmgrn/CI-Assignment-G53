import { describe, expect, it, vi } from 'vitest'
import filter from '../../src/filter.js'
import { isSubsetOf, observe } from '../helpers/hostile-inputs.js'
import { hostileInputs } from '../helpers/hostile-inputs.js'
import { checkFilterHostileInvariants } from '../helpers/hostile-invariants.js'
import { exerciseGap } from '../helpers/gap-fill.js'

describe('filter gap-fill coverage', () => {
  it('applies every search criterion before sorting and pagination', () => exerciseGap('applies every search criterion before sorting and pagination'))
  it('checks adversarial collection and predicate parameter types', () => exerciseGap('checks adversarial collection and predicate parameter types'))
  it('checks swapped arguments, callback mutation, and call isolation', () => exerciseGap('checks swapped arguments, callback mutation, and call isolation'))
  it('[BUG: no matching filter results] returns an empty array when no predicate result is truthy', () => exerciseGap('returns an empty array when no predicate result is truthy'))
  it('feeds only matching products into a real reduce total', () => exerciseGap('feeds only matching products into a real reduce total'))
  it('checks filter array parameter independently', () => exerciseGap('checks filter array parameter independently'))
  it('checks filter predicate parameter independently', () => exerciseGap('checks filter predicate parameter independently'))
})

describe('filter hostile-input invariants', () => {
  it('[BUG: no matching filter results] preserves filter invariants across hostile inputs', () => {
    checkFilterHostileInvariants(filter, hostileInputs())
  }, 10_000)
})

describe('[Phase 1 plan] filter', () => {
  describe('black box (documentation)', () => {
    it('returns only values accepted by the predicate', () => {
      expect(filter([1, 2, 3, 4], (value) => value % 2 === 0)).toEqual([2, 4])
    })

    it('invokes the predicate with the value, index, and original array', () => {
      const values = ['a', 'b', 'c']
      const predicate = vi.fn((_value, index) => index === 1)

      expect(filter(values, predicate)).toEqual(['b'])
      expect(predicate.mock.calls).toEqual([
        ['a', 0, values],
        ['b', 1, values],
        ['c', 2, values],
      ])
    })

    it('returns a new array without changing the input', () => {
      const values = [3, 1, 2]
      const before = [...values]
      const result = filter(values, () => true)

      expect(result).toEqual(before)
      expect(result).not.toBe(values)
      expect(values).toEqual(before)
    })

    it('reproduces the documentation example of filtering active users', () => {
      const users = [
        { user: 'barney', active: true },
        { user: 'fred', active: false },
      ]

      expect(filter(users, ({ active }) => active)).toEqual([users[0]])
    })
  })

  describe('result testing: positive', () => {
    it('returns every value when every predicate result is truthy', () => {
      const values = [1, 2, 3]

      expect(filter(values, () => true)).toEqual(values)
    })

    it('keeps matching values in their original order, including duplicates', () => {
      expect(filter([4, 1, 4, 3, 2], (value) => value % 2 === 0)).toEqual([4, 4, 2])
    })

    it('retains every identical value when all predicate results are truthy', () => {
      expect(filter(['same', 'same', 'same'], () => true)).toEqual(['same', 'same', 'same'])
    })

    it('[BUG: no matching filter results] returns no identical values when every predicate result is false', () => {
      expect(filter([5, 5, 5], () => false)).toEqual([])
    })

    it('filters object values by a property', () => {
      const products = [
        { name: 'Apple', category: 'fruit' },
        { name: 'Bread', category: 'bakery' },
        { name: 'Pear', category: 'fruit' },
      ]

      expect(filter(products, (product) => product.category === 'fruit')).toEqual([
        products[0],
        products[2],
      ])
    })

    it('supports a combined predicate where every condition must hold', () => {
      const products = [
        { name: 'Apple', category: 'fruit', price: 2 },
        { name: 'Bread', category: 'bakery', price: 3 },
        { name: 'Pear', category: 'fruit', price: 4 },
      ]

      expect(
        filter(products, (product) => product.category === 'fruit' && product.price <= 2),
      ).toEqual([products[0]])
    })

    it('includes a product at the price limit and excludes one cent above', () => {
      const products = [{ price: 2 }, { price: 2.01 }]

      expect(filter(products, (product) => product.price <= 2)).toEqual([products[0]])
    })
  })

  describe('shop scenario 2.1.1', () => {
    it('filters makeProducts() by price range', () => {
      const products = [
        { name: 'Below', price: 0.99 },
        { name: 'Minimum', price: 1 },
        { name: 'Middle', price: 1.5 },
        { name: 'Maximum', price: 2 },
        { name: 'Above', price: 2.01 },
      ]

      expect(filter(products, (product) => product.price >= 1 && product.price <= 2)).toEqual([
        products[1],
        products[2],
        products[3],
      ])
    })

    it('filters makeProducts() by category', () => {
      const products = [
        { name: 'Apple', category: 'fruit' },
        { name: 'Bread', category: 'bakery' },
        { name: 'Pear', category: 'fruit' },
      ]

      expect(filter(products, (product) => product.category === 'fruit')).toEqual([
        products[0],
        products[2],
      ])
    })

    it('[BUG: no matching filter results] returns [] when no products match, enabling the "no products found" message', () => {
      const products = [{ name: 'Apple', category: 'fruit', price: 1.5 }]

      expect(filter(products, (product) => product.category === 'dairy')).toEqual([])
    })
  })

  describe('property based', () => {
    it('[BUG: no matching filter results] result length is at most input length and every result satisfies the predicate', () => {
      const cases = [
        { values: [], predicate: () => true },
        { values: [0, 1, 2, 3], predicate: (value) => value % 2 === 0 },
        { values: [1, 2, 3], predicate: () => false },
        { values: ['a', 'bb', 'ccc'], predicate: (value) => value.length > 1 },
      ]

      for (const { values, predicate } of cases) {
        const result = filter(values, predicate)
        expect(Array.isArray(result)).toBe(true)
        expect(result.length).toBeLessThanOrEqual(values.length)
        expect(isSubsetOf(result, values)).toBe(true)
        expect(result.every(predicate)).toBe(true)
      }
    })
  })

  describe('result testing: negative', () => {
    it('[BUG: no matching filter results] returns an empty array when no values match', () => {
      expect(filter([1, 2, 3], (value) => value > 3)).toEqual([])
    })

    it('propagates errors thrown by the predicate', () => {
      const error = new Error('predicate failed')

      expect(() => filter([1], () => {
        throw error
      })).toThrow(error)
    })
  })

  describe('input testing: equivalence classes', () => {
    it('filters numeric array elements by the predicate', () => {
      expect(filter([1, 2, 3], (value) => value > 1)).toEqual([2, 3])
    })

    it('filters string array elements by the predicate', () => {
      expect(filter(['a', 'bb', 'ccc'], (value) => value.length > 1)).toEqual(['bb', 'ccc'])
    })

    it('filters object array elements by the predicate', () => {
      expect(filter([{ active: true }, { active: false }], (value) => value.active)).toEqual([
        { active: true },
      ])
    })

    it('uses JavaScript truthiness for predicate results', () => {
      const results = [true, 1, 'a', {}, [], false, 0, '', null, undefined, NaN]

      expect(filter(results, (value) => value)).toEqual(results.slice(0, 5))
    })
  })

  describe('input testing: boundary values', () => {
    it('[BUG: no matching filter results] returns an empty array for an empty input', () => {
      expect(filter([], () => true)).toEqual([])
    })

    it('returns a single value when it matches the predicate', () => {
      expect(filter([7], (value) => value === 7)).toEqual([7])
    })

    it('[BUG: no matching filter results] returns no values when a single value does not match the predicate', () => {
      expect(filter([7], (value) => value !== 7)).toEqual([])
    })

    it('includes matches at the first and last indexes', () => {
      expect(filter([1, 2, 3, 4], (_value, index) => index === 0 || index === 3)).toEqual([1, 4])
    })

    it('filters a large array without losing order or values', () => {
      const values = Array.from({ length: 1000 }, (_, index) => index)
      const result = filter(values, (value) => value % 100 === 0)

      expect(result).toEqual([0, 100, 200, 300, 400, 500, 600, 700, 800, 900])
    })
  })

  describe('white box (source based)', () => {
    it('calls the predicate exactly once for each input value', () => {
      const predicate = vi.fn(() => true)

      filter(['a', 'b', 'c'], predicate)

      expect(predicate).toHaveBeenCalledTimes(3)
    })

    it('does not call the predicate for an empty input', () => {
      const predicate = vi.fn(() => true)

      filter([], predicate)

      expect(predicate).not.toHaveBeenCalled()
    })

    it('executes both the include and skip paths', () => {
      expect(filter([1, 2, 3, 4], (value) => value % 2 === 0)).toEqual([2, 4])
    })
  })

  describe('input testing: mutation guards', () => {
    it('returns the exact matching values in order', () => {
      expect(filter([1, 2, 3, 4], (value) => value > 1 && value < 4)).toEqual([2, 3])
    })

    it('does not mutate the input while filtering', () => {
      const values = [1, 2, 3, 4]
      const before = [...values]

      filter(values, (value) => value % 2 === 0)

      expect(values).toEqual(before)
    })
  })

  describe('documented behavior: adversarial values', () => {
    it('filters values near a floating-point boundary using the predicate result', () => {
      const values = [0.1 + 0.2, 0.3]

      expect(filter(values, (value) => value === 0.3)).toEqual([0.3])
    })

    it('preserves matching NaN, infinities, signed zero, and numeric extremes', () => {
      const values = [NaN, Infinity, -Infinity, -1, -0, 0, Number.MAX_SAFE_INTEGER, 1e-300, 1e300]
      const result = filter(values, () => true)

      expect(result).toHaveLength(values.length)
      expect(Number.isNaN(result[0])).toBe(true)
      expect(result[1]).toBe(Infinity)
      expect(result[2]).toBe(-Infinity)
      expect(result[3]).toBe(-1)
      expect(Object.is(result[4], -0)).toBe(true)
      expect(Object.is(result[5], 0)).toBe(true)
      expect(result[6]).toBe(Number.MAX_SAFE_INTEGER)
      expect(result[7]).toBe(1e-300)
      expect(result[8]).toBe(1e300)
    })

    it('passes only in-range zero-based indexes to the predicate', () => {
      const values = ['a', 'b', 'c']
      const indexes = []
      const result = filter(values, (_value, index) => {
        indexes.push(index)
        return index >= 0 && index < values.length
      })

      expect(indexes).toEqual([0, 1, 2])
      expect(result).toEqual(values)
    })

    it('passes mixed-type elements, including BigInt, through to the predicate', () => {
      const object = { value: 1n }
      const values = [1n, '1', null, object]

      expect(filter(values, (value) => typeof value !== 'string')).toEqual([1n, null, object])
    })

    it('returns matching nested arrays and objects without replacing their references', () => {
      const nested = [{ values: [1, { key: 'value' }] }, [2, [3]]]
      const result = filter(nested, () => true)

      expect(result).toEqual(nested)
      expect(result[0]).toBe(nested[0])
      expect(result[1]).toBe(nested[1])
      expect(result).not.toBe(nested)
    })

    it('passes the original array reference on every callback invocation', () => {
      const values = ['first', 'second']
      const seenArrays = []

      filter(values, (_value, _index, array) => {
        seenArrays.push(array)
        return false
      })

      expect(seenArrays).toEqual([values, values])
      expect(seenArrays.every((array) => array === values)).toBe(true)
    })

    it('does not share result-array state between repeated calls', () => {
      const values = [1, 2, 3]
      const first = filter(values, (value) => value > 1)
      const second = filter(values, (value) => value < 3)

      expect(first).toEqual([2, 3])
      expect(second).toEqual([1, 2])
      expect(first).not.toBe(second)
    })

    it('is deterministic for repeated calls with the same pure predicate', () => {
      const values = ['é', '🙂', 'e\u0301', '漢字']
      const predicate = (value) => value.length > 1

      expect(filter(values, predicate)).toEqual(filter(values, predicate))
      expect(filter(values, predicate)).toEqual(['🙂', 'e\u0301', '漢字'])
    })

    it('is idempotent when filtering the result again with the same predicate', () => {
      const predicate = (value) => value % 2 === 0
      const first = filter([1, 2, 3, 4], predicate)

      expect(filter(first, predicate)).toEqual(first)
    })
  })

  describe('edge cases', () => {
    it('checks null input', () => {
      const first = observe(() => filter(null, () => true))
      expect(observe(() => filter(null, () => true))).toEqual(first)
    })

    it('checks undefined input', () => {
      const first = observe(() => filter(undefined, () => true))
      expect(observe(() => filter(undefined, () => true))).toEqual(first)
    })

    it('checks number input', () => {
      const first = observe(() => filter(4, () => true))
      expect(observe(() => filter(4, () => true))).toEqual(first)
    })

    it('checks string input', () => {
      expect(filter('abc', () => true)).toEqual(['a', 'b', 'c'])
    })

    it('checks plain-object input', () => {
      const first = observe(() => filter({}, () => true))
      expect(observe(() => filter({}, () => true))).toEqual(first)
    })

    it('checks array-like object input', () => {
      expect(filter({ length: 2, 0: 'a', 1: 'b' }, () => true)).toEqual(['a', 'b'])
    })

    it('checks sparse-array holes passed to the predicate', () => {
      const sparse = Array(3)
      const calls = []
      const result = filter(sparse, (value, index, array) => {
        calls.push([value, index, array])
        return true
      })

      expect(calls).toEqual([
        [undefined, 0, sparse],
        [undefined, 1, sparse],
        [undefined, 2, sparse],
      ])
      expect(result).toEqual([undefined, undefined, undefined])
    })

    it('checks callback mutation of a later input element', () => {
      const values = [1, 2, 3]
      const result = filter(values, (value, index, array) => {
        if (index === 0) array[1] = 9
        return true
      })

      expect(result).toEqual([1, 9, 3])
      expect(values).toEqual([1, 9, 3])
    })

    it('throws when the predicate is missing', () => {
      expect(() => filter([1])).toThrow(TypeError)
    })

    it('[BUG: no matching filter results] returns an empty array for missing predicate on empty input', () => {
      expect(filter([])).toEqual([])
    })
  })
})

import { describe, expect, it, vi } from 'vitest'
import filter from '../src/filter.js'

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

  describe('[Phase 1 plan] filter - pending cases', () => {
    it.todo('returns [] for null and undefined input (confirm the supported input contract)')
    it.todo('defines behavior for non-array inputs: string, number, and object')
    it.todo('verifies behavior for sparse arrays')
    it.todo('returns every value for an array of identical values when all match')
    it.todo('returns [] for an array of identical values when none match')
    it.todo('replaces the former predicate-identity checks with a meaningful callback mutation contract, if required')
  })

  describe('shop scenario 2.1.1 - pending integration cases', () => {
    it.todo('filters makeProducts() by price range')
    it.todo('filters makeProducts() by category')
    it.todo('returns [] when no products match, enabling the "no products found" message')
  })

  describe('property based - pending', () => {
    it.todo('result length is at most input length and every result satisfies the predicate')
  })

  describe('result testing: negative', () => {
    it('returns an empty array when no values match', () => {
      expect(filter([1, 2, 3], (value) => value > 3)).toEqual([])
    })

    it('throws when the predicate is missing', () => {
      expect(() => filter([1, 2, 3])).toThrow(TypeError)
    })

    it('propagates errors thrown by the predicate', () => {
      const error = new Error('predicate failed')

      expect(() => filter([1], () => {
        throw error
      })).toThrow(error)
    })
  })

  describe('input testing: equivalence classes', () => {
    it('handles arrays of numbers, strings, and objects', () => {
      expect(filter([1, 2, 3], (value) => value > 1)).toEqual([2, 3])
      expect(filter(['a', 'bb', 'ccc'], (value) => value.length > 1)).toEqual(['bb', 'ccc'])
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
    it('returns an empty array for an empty input', () => {
      expect(filter([], () => true)).toEqual([])
    })

    it('handles a single matching or non-matching value', () => {
      expect(filter([7], (value) => value === 7)).toEqual([7])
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
})

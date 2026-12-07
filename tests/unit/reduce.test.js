import { describe, expect, it, vi } from "vitest";
import reduce from '../../src/reduce.js';
import { hostileInputs } from '../helpers/hostile-inputs.js'
import { checkReduceHostileInvariants } from '../helpers/hostile-invariants.js'
import { exerciseGap } from '../helpers/gap-fill.js'

describe('reduce gap-fill coverage', () => {
  it('recalculates the cart total after quantity and removal changes', () => exerciseGap('recalculates the cart total after quantity and removal changes'))
  it('checks adversarial collection, iteratee, and accumulator values', () => exerciseGap('checks adversarial collection, iteratee, and accumulator values'))
  it('checks swapped arguments, callback mutation, and interleaved reductions', () => exerciseGap('checks swapped arguments, callback mutation, and interleaved reductions'))
  it('uses real add as the cart reduction iteratee', () => exerciseGap('uses real add as the cart reduction iteratee'))
  it('checks documented reduce grouping without assuming object iteration order', () => exerciseGap('checks documented reduce grouping without assuming object iteration order'))
  it('checks reduce collection parameter independently', () => exerciseGap('checks reduce collection parameter independently'))
  it('checks reduce iteratee parameter independently', () => exerciseGap('checks reduce iteratee parameter independently'))
  it('checks reduce accumulator parameter independently', () => exerciseGap('checks reduce accumulator parameter independently'))
})

describe('reduce hostile-input invariants', () => {
  it('returns supplied accumulators and threads successive iteratee values', () => {
    checkReduceHostileInvariants(reduce, hostileInputs())
  }, 10_000)
})

describe('[Phase 1 plan] reduce', () => {
  describe('black box (documentation)', () => {
    it('works', () => {
      expect(() => reduce([1, 2], (sum, n) => sum + n, 0)).not.toThrow()
    })

    it('returns the documented sum for an array', () => {
        expect(reduce([1, 2], (sum, n) => sum + n, 0)).toBe(3)
    })
  })

  describe('black box (documentation)', () => {
    it('sums the documented array values', () => {
      expect(reduce([1, 2], (sum, value) => sum + value, 0)).toBe(3)
    })

    it('passes an object value and its key to the iteratee', () => {
      const collection = { a: 4 }
      const iteratee = vi.fn((result, value) => result + value)

      expect(reduce(collection, iteratee, 0)).toBe(4)
      expect(iteratee).toHaveBeenCalledWith(0, 4, 'a', collection)
    })

    it('uses the first element as the accumulator when omitted', () => {
      const values = [10, 3, 2]
      const iteratee = vi.fn((result, value) => result - value)

      expect(reduce(values, iteratee)).toBe(5)
      expect(iteratee.mock.calls).toEqual([[10, 3, 1, values], [7, 2, 2, values]])
    })

    it('passes the accumulator, value, index, and collection to the iteratee', () => {
      const values = [2, 5]
      const iteratee = vi.fn((result, value) => result + value)

      expect(reduce(values, iteratee, 1)).toBe(8)
      expect(iteratee.mock.calls).toEqual([[1, 2, 0, values], [3, 5, 1, values]])
    })

    it('returns the initial accumulator for an empty collection', () => {
      const accumulator = { total: 0 }
      const iteratee = vi.fn()

      expect(reduce([], iteratee, accumulator)).toBe(accumulator)
      expect(iteratee).not.toHaveBeenCalled()
    })

    describe('edge cases', () => {
      it('returns undefined for an empty array without an accumulator', () => {
        expect(reduce([], vi.fn())).toBeUndefined()
      })

      it.each([null, undefined])('returns the supplied accumulator for a nullish collection (%s)', (collection) => {
        const accumulator = { unchanged: true }
        const iteratee = vi.fn()

        expect(reduce(collection, iteratee, accumulator)).toBe(accumulator)
        expect(iteratee).not.toHaveBeenCalled()
      })
    })
  })

  describe('result testing: positive', () => {
    it('sums numbers', () => {
      expect(reduce([3, 6, 9], (sum, value) => sum + value, 0)).toBe(18)
    })

    it('builds an object from an array', () => {
      const result = reduce(['a', 'b'], (accumulator, value, index) => {
        accumulator[index] = value
        return accumulator
      }, {})

      expect(result).toEqual({ 0: 'a', 1: 'b' })
    })

    it('builds an array from an object', () => {
      const result = reduce({ first: 3, second: 7 }, (accumulator, value) => {
        accumulator.push(value)
        return accumulator
      }, [])

      expect(result.slice().sort((a, b) => a - b)).toEqual([3, 7])
    })

    it('concatenates strings', () => {
      expect(reduce(['b', 'c'], (result, value) => result + value, 'a')).toBe('abc')
    })

    it('uses an accumulator whose type differs from the elements', () => {
      expect(reduce([2, 4], (result, value) => {
        result.total += value
        return result
      }, { total: 0 })).toEqual({ total: 6 })
    })
  })

  describe('result testing: negative', () => {
    describe('edge cases', () => {
      it('throws when a non-function iteratee must be invoked', () => {
        expect(() => reduce([1, 2], null, 0)).toThrow(TypeError)
      })

      it('propagates an error thrown inside the iteratee', () => {
        const error = new Error('iteration failed')
        const iteratee = vi.fn((sum, value) => {
          if (value === 2) throw error
          return sum + value
        })

        expect(() => reduce([1, 2, 3], iteratee, 0)).toThrow(error)
        expect(iteratee.mock.calls.map(([sum, value]) => [sum, value])).toEqual([[0, 1], [1, 2]])
      })

      it.each([0, true])('returns undefined for a non-collection primitive (%s)', (collection) => {
        const iteratee = vi.fn()

        expect(reduce(collection, iteratee)).toBeUndefined()
        expect(iteratee).not.toHaveBeenCalled()
      })
    })
  })

  describe('input testing: good and bad inputs (equivalence classes)', () => {
    it('reduces arrays, objects, and array-like inputs with the same values consistently', () => {
      const arrayResult = reduce([3, 8], (sum, value) => sum + value, 0)
      const objectResult = reduce({ first: 3, second: 8 }, (sum, value) => sum + value, 0)
      const arrayLikeResult = reduce({ 0: 3, 1: 8, length: 2 }, (sum, value) => sum + value, 0)

      expect([arrayResult, objectResult, arrayLikeResult]).toEqual([11, 11, 11])
    })

    it('accepts zero, empty-string, array, and object accumulators', () => {
      expect(reduce([2], (accumulator) => accumulator, 0)).toBe(0)
      expect(reduce([2], (accumulator) => accumulator, '')).toBe('')
      const arrayAccumulator = []
      const objectAccumulator = {}
      expect(reduce([2], (accumulator) => accumulator, arrayAccumulator)).toBe(arrayAccumulator)
      expect(reduce([2], (accumulator) => accumulator, objectAccumulator)).toBe(objectAccumulator)
    })
  })

  describe('input testing: boundary values', () => {
    it('returns the accumulator for an empty collection', () => {
      expect(reduce([], (sum, value) => sum + value, 12)).toBe(12)
    })

    describe('edge cases', () => {
      it('returns undefined for an empty collection without an accumulator', () => {
        expect(reduce([], vi.fn())).toBeUndefined()
      })
    })

    it('returns the only element and never calls the iteratee when the accumulator is omitted', () => {
      const iteratee = vi.fn()

      expect(reduce([9], iteratee)).toBe(9)
      expect(iteratee).not.toHaveBeenCalled()
    })

    it('calls the iteratee exactly once for one element with an accumulator', () => {
      const values = [9]
      const iteratee = vi.fn((sum, value) => sum + value)

      expect(reduce(values, iteratee, 1)).toBe(10)
      expect(iteratee).toHaveBeenCalledTimes(1)
      expect(iteratee).toHaveBeenCalledWith(1, 9, 0, values)
    })

    it('calls the iteratee exactly once for two elements without an accumulator', () => {
      const values = [9, 4]
      const iteratee = vi.fn((sum, value) => sum + value)

      expect(reduce(values, iteratee)).toBe(13)
      expect(iteratee).toHaveBeenCalledTimes(1)
      expect(iteratee).toHaveBeenCalledWith(9, 4, 1, values)
    })
  })

  describe('white box (source based)', () => {
    it('uses the supplied accumulator or the first value when omitted', () => {
      expect(reduce([2, 3], (sum, value) => sum + value, 10)).toBe(15)
      expect(reduce([2, 3], (sum, value) => sum + value)).toBe(5)
    })

    it('reduces arrays and objects through their respective collection paths', () => {
      expect(reduce([2, 3], (sum, value) => sum + value, 0)).toBe(5)
      expect(reduce({ first: 2, second: 3 }, (sum, value) => sum + value, 0)).toBe(5)
    })

    describe('edge cases', () => {
      it.each([null, undefined])('returns undefined for a nullish collection without an accumulator (%s)', (collection) => {
        expect(reduce(collection, vi.fn())).toBeUndefined()
      })

      it('treats an explicitly supplied undefined accumulator as supplied', () => {
        const values = [7]
        const iteratee = vi.fn((_accumulator, value) => value)

        expect(reduce(values, iteratee, undefined)).toBe(7)
        expect(iteratee).toHaveBeenCalledWith(undefined, 7, 0, values)
      })
    })
  })

  describe('isolation (section 4.1)', () => {
    it('uses the iteratee return values as successive accumulators', () => {
      const iteratee = vi.fn().mockReturnValueOnce('first').mockReturnValueOnce('last')

      expect(reduce([1, 2], iteratee, 0)).toBe('last')
      expect(iteratee.mock.calls.map(([accumulator]) => accumulator)).toEqual([0, 'first'])
    })

    it('calls the iteratee length times with an accumulator and length minus one without', () => {
      const withAccumulator = vi.fn((sum, value) => sum + value)
      const withoutAccumulator = vi.fn((sum, value) => sum + value)

      reduce([1, 2, 3], withAccumulator, 0)
      reduce([1, 2, 3], withoutAccumulator)

      expect(withAccumulator).toHaveBeenCalledTimes(3)
      expect(withoutAccumulator).toHaveBeenCalledTimes(2)
    })

    it('allows a vi.fn iteratee to return fixed values without involving other callbacks', () => {
      const iteratee = vi.fn().mockReturnValue('fixed')

      expect(reduce([1, 2], iteratee, 'initial')).toBe('fixed')
      expect(iteratee).toHaveBeenCalledTimes(2)
    })
  })

  describe('input testing: mutation examination (mutation guards)', () => {
    it('asserts the exact accumulator passed to each call', () => {
      const values = [3, 2, 1]
      const iteratee = vi.fn((sum, value) => sum - value)

      expect(reduce(values, iteratee, 10)).toBe(4)
      expect(iteratee.mock.calls.map(([accumulator]) => accumulator)).toEqual([10, 7, 5])
    })

    it('uses subtraction to detect swapped accumulator and value arguments', () => {
      expect(reduce([3], (accumulator, value) => accumulator - value, 10)).toBe(7)
    })

    it('asserts exact array indexes and object keys passed to the iteratee', () => {
      const values = ['x', 'y']
      const arrayIteratee = vi.fn((result) => result)
      const object = { sku: 'z' }
      const objectIteratee = vi.fn((result) => result)

      reduce(values, arrayIteratee, '')
      reduce(object, objectIteratee, '')

      expect(arrayIteratee.mock.calls.map(([, , index]) => index)).toEqual([0, 1])
      expect(objectIteratee.mock.calls.map(([, , key]) => key)).toEqual(['sku'])
    })
  })
})

describe('shop scenario 2.1.2', () => {
  it('calculates the total price times quantity for every cart row', () => {
    const cart = [{ price: 2, quantity: 3 }, { price: 5, quantity: 2 }]

    expect(reduce(cart, (total, row) => total + row.price * row.quantity, 0)).toBe(16)
  })

  it('returns zero for an empty cart', () => {
    expect(reduce([], (total, row) => total + row.price * row.quantity, 0)).toBe(0)
  })

  it('recalculates the total after a quantity change', () => {
    const cart = [{ price: 2, quantity: 2 }, { price: 5, quantity: 1 }]
    const total = () => reduce(cart, (sum, row) => sum + row.price * row.quantity, 0)

    expect(total()).toBe(9)
    cart[1].quantity = 3
    expect(total()).toBe(19)
  })

  it('excludes a row after it is removed from the cart', () => {
    const cart = [{ price: 2, quantity: 2 }, { price: 5, quantity: 1 }]
    const remaining = cart.filter((row) => row.price !== 2)

    expect(reduce(remaining, (sum, row) => sum + row.price * row.quantity, 0)).toBe(5)
  })

  it('handles decimal prices within two decimal places', () => {
    const cart = [{ price: 0.1, quantity: 1 }, { price: 0.2, quantity: 1 }]

    expect(reduce(cart, (total, row) => total + row.price * row.quantity, 0)).toBeCloseTo(0.3, 2)
  })
})

describe('reduce documented behavior', () => {
  describe('normal', () => {
    it('groups object keys by value without assuming object iteration order', () => {
      const input = { a: 1, b: 2, c: 1 }
      const result = reduce(input, (groups, value, key) => {
        (groups[value] || (groups[value] = [])).push(key)
        return groups
      }, {})

      expect(Object.fromEntries(
        Object.entries(result).map(([value, keys]) => [value, keys.slice().sort()])
      )).toEqual({ 1: ['a', 'c'], 2: ['b'] })
    })

    it('passes the prior accumulator, value, index, and original array to each iteratee call', () => {
      const values = [4, 7]
      const iteratee = vi.fn((accumulator, value) => accumulator - value)

      expect(reduce(values, iteratee, 20)).toBe(9)
      expect(iteratee.mock.calls).toEqual([
        [20, 4, 0, values],
        [16, 7, 1, values],
      ])
    })

    it('uses the first array element as the accumulator when it is omitted', () => {
      const values = [12, 5, 2]
      const iteratee = vi.fn((accumulator, value) => accumulator - value)

      expect(reduce(values, iteratee)).toBe(5)
      expect(iteratee.mock.calls).toEqual([
        [12, 5, 1, values],
        [7, 2, 2, values],
      ])
    })

    it('returns an explicitly supplied accumulator unchanged for an empty array', () => {
      const accumulator = { total: 0 }
      const iteratee = vi.fn()

      expect(reduce([], iteratee, accumulator)).toBe(accumulator)
      expect(iteratee).not.toHaveBeenCalled()
    })

    it('passes an undefined iteratee result as the next accumulator', () => {
      const iteratee = vi.fn()

      expect(reduce([1, 2], iteratee, 0)).toBeUndefined()
      expect(iteratee.mock.calls).toEqual([[0, 1, 0, [1, 2]], [undefined, 2, 1, [1, 2]]])
    })

    it('passes an object key and the original object to the iteratee', () => {
      const collection = { sku: 9 }
      const iteratee = vi.fn((accumulator, value) => accumulator + value)

      expect(reduce(collection, iteratee, 1)).toBe(10)
      expect(iteratee.mock.calls).toEqual([[1, 9, 'sku', collection]])
    })

    it('accepts falsy values as explicitly supplied accumulators', () => {
      for (const accumulator of [0, '', false, null]) {
        const iteratee = vi.fn((initial) => initial)

        expect(reduce([1], iteratee, accumulator)).toBe(accumulator)
        expect(iteratee).toHaveBeenCalledTimes(1)
        expect(iteratee.mock.calls[0][0]).toBe(accumulator)
      }
    })
  })

  describe('boundary', () => {
    it('returns the sole element unchanged when no accumulator is supplied', () => {
      const value = Number.MAX_SAFE_INTEGER
      const iteratee = vi.fn()

      expect(reduce([value], iteratee)).toBe(value)
      expect(iteratee).not.toHaveBeenCalled()
    })

    it('reduces a large array without skipping its final element', () => {
      const values = Array.from({ length: 10_000 }, (_, index) => index + 1)

      expect(reduce(values, (sum, value) => sum + value, 0)).toBe(50_005_000)
    })

    it('threads a BigInt accumulator through all values', () => {
      expect(reduce([2n, 3n, 5n], (sum, value) => sum + value, 0n)).toBe(10n)
    })

    it('accumulates values beyond the safe-integer boundary without skipping an iteration', () => {
      const iteratee = vi.fn((sum, value) => sum + value)

      expect(reduce([Number.MAX_SAFE_INTEGER, 1], iteratee, 0)).toBe(9_007_199_254_740_992)
      expect(iteratee).toHaveBeenCalledTimes(2)
    })
  })
})

describe('edge cases', () => {
  describe('invalid input and unusual collections', () => {
    it.each([null, undefined])('returns the supplied accumulator for a nullish collection (%s)', (collection) => {
      const accumulator = { unchanged: true }
      const iteratee = vi.fn()

      expect(reduce(collection, iteratee, accumulator)).toBe(accumulator)
      expect(iteratee).not.toHaveBeenCalled()
    })

    it.each([0, NaN, Infinity, -Infinity, true])('returns undefined for a non-collection primitive (%s)', (collection) => {
      const iteratee = vi.fn()

      expect(reduce(collection, iteratee)).toBeUndefined()
      expect(iteratee).not.toHaveBeenCalled()
    })

    it('returns undefined for an empty array when no accumulator is supplied', () => {
      expect(reduce([], vi.fn())).toBeUndefined()
    })

    it('treats an explicitly supplied undefined accumulator as supplied', () => {
      const values = [6]
      const iteratee = vi.fn((_accumulator, value) => value)

      expect(reduce(values, iteratee, undefined)).toBe(6)
      expect(iteratee).toHaveBeenCalledWith(undefined, 6, 0, values)
    })

    it('reduces a string as an array-like collection', () => {
      expect(reduce('cat', (result, character) => result + character.toUpperCase())).toBe('cAT')
    })

    it('reduces an array-like object by its numeric indexes', () => {
      const values = { 0: 3, 1: 8, length: 2 }

      expect(reduce(values, (sum, value) => sum + value, 0)).toBe(11)
    })

    it('does not visit a negative numeric property on an array-like object', () => {
      const values = { '-1': 40, 0: 2, length: 1 }
      const visited = []

      expect(reduce(values, (sum, value, index) => {
        visited.push(index)
        return sum + value
      }, 0)).toBe(2)
      expect(visited).toEqual([0])
    })

    it('visits sparse array holes as undefined values', () => {
      const values = [2, , 6]
      const calls = []

      const result = reduce(values, (seen, value, index) => {
        calls.push([value, index])
        return seen + (value === undefined ? 10 : value)
      }, 0)

      expect(result).toBe(18)
      expect(calls).toEqual([[2, 0], [undefined, 1], [6, 2]])
    })

    it('iterates own enumerable object keys but not inherited keys', () => {
      const prototype = { inherited: 100 }
      const collection = Object.assign(Object.create(prototype), { first: 2, second: 5 })
      const visited = []

      expect(reduce(collection, (sum, value, key) => {
        visited.push(key)
        return sum + value
      }, 0)).toBe(7)
      expect(visited.slice().sort()).toEqual(['first', 'second'])
    })

    it('passes Unicode object keys through as keys', () => {
      const collection = { '猫': 2, 'é': 3 }
      const keys = []

      expect(reduce(collection, (sum, value, key) => {
        keys.push(key)
        return sum + value
      }, 0)).toBe(5)
      expect(keys.slice().sort()).toEqual(['猫', 'é'].sort())
    })

    it('throws when a non-function iteratee must be invoked', () => {
      expect(() => reduce([1, 2], null, 0)).toThrow(TypeError)
    })

    it('propagates an iteratee exception and does not process later array elements', () => {
      const values = [1, 2, 3]
      const error = new Error('iteration failed')
      const iteratee = vi.fn((sum, value) => {
        if (value === 2) throw error
        return sum + value
      })

      expect(() => reduce(values, iteratee, 0)).toThrow(error)
      expect(iteratee.mock.calls.map(([sum, value]) => [sum, value])).toEqual([[0, 1], [1, 2]])
    })
  })

  describe('mutation and repeatability', () => {
    it('does not mutate an array when the iteratee is pure and returns the same result on a repeated call', () => {
      const values = [3, 1, 4]
      const before = values.slice()
      const sum = (accumulator, value) => accumulator + value

      expect(reduce(values, sum, 0)).toBe(8)
      expect(values).toEqual(before)
      expect(reduce(values, sum, 0)).toBe(8)
      expect(values).toEqual(before)
    })

    it('returns the same accumulator reference when the iteratee mutates that accumulator', () => {
      const accumulator = []
      const values = ['a', 'b']

      const result = reduce(values, (result, value) => {
        result.push(value)
        return result
      }, accumulator)

      expect(result).toBe(accumulator)
      expect(result).toEqual(['a', 'b'])
    })

    it('uses the current collection values when an iteratee changes a later element', () => {
      const values = [1, 2, 3]
      const visited = []

      const result = reduce(values, (sum, value, index) => {
        visited.push(value)
        if (index === 0) values[1] = 20
        return sum + value
      }, 0)

      expect(result).toBe(24)
      expect(visited).toEqual([1, 20, 3])
    })

    it('does not mutate an object collection when the iteratee is pure', () => {
      const collection = { first: 3, second: 5 }
      const before = { ...collection }

      expect(reduce(collection, (sum, value) => sum + value, 0)).toBe(8)
      expect(collection).toEqual(before)
    })

    it('ignores elements appended after iteration begins', () => {
      const values = [1, 2]

      const result = reduce(values, (sum, value, index) => {
        if (index === 0) values.push(100)
        return sum + value
      }, 0)

      expect(result).toBe(3)
      expect(values).toEqual([1, 2, 100])
    })
  })

  describe('numeric and mixed values', () => {
    it('preserves negative zero when it is the only value and the accumulator is omitted', () => {
      const result = reduce([-0], (accumulator) => accumulator)

      expect(Object.is(result, -0)).toBe(true)
    })

    it('preserves the smallest positive subnormal value when it is the seed', () => {
      const value = Number.MIN_VALUE

      expect(reduce([value], (accumulator) => accumulator)).toBe(value)
    })

    it('keeps NaN as the accumulated result when the callback propagates it', () => {
      expect(Number.isNaN(reduce([NaN, 1], (sum, value) => sum + value))).toBe(true)
    })

    it('keeps positive Infinity as the accumulated result', () => {
      expect(reduce([Infinity, 1], (sum, value) => sum + value)).toBe(Infinity)
    })

    it('accumulates zero and negative values without changing their positions', () => {
      const calls = []

      expect(reduce([0, -1, 1], (sum, value, index) => {
        calls.push([sum, value, index])
        return sum + value
      }, 0)).toBe(0)
      expect(calls).toEqual([[0, 0, 0], [0, -1, 1], [-1, 1, 2]])
    })

    it('allows an iteratee to define accumulation across mixed value types', () => {
      expect(reduce([1, 'two', 3], (result, value) => `${result}|${value}`, '')).toBe('|1|two|3')
    })

    it('passes duplicate values to the iteratee once per array position', () => {
      expect(reduce([4, 4, 4], (count, value) => count + (value === 4 ? 1 : 0), 0)).toBe(3)
    })

    it('threads a numeric-looking string value into the next callback call unchanged', () => {
      expect(reduce([1, '2', 3], (sum, value) => sum + value, 0)).toBe('123')
    })

    it('accumulates decimal values with ordinary floating-point precision', () => {
      expect(reduce([0.1, 0.2], (sum, value) => sum + value, 0)).toBeCloseTo(0.3, 10)
    })

    it('passes nested values through the iteratee without flattening them', () => {
      const nested = [[2, 3], [4]]

      expect(reduce(nested, (sum, values) => sum + values.reduce((total, value) => total + value, 0), 0)).toBe(9)
    })
  })
})

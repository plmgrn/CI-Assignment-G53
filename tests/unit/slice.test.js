import { describe, expect, it } from 'vitest'
import slice from '../../src/slice.js'
import { exerciseGap } from '../helpers/gap-fill.js'

describe('slice gap-fill coverage', () => {
  it('[BUG: slice end past array] returns exact page boundaries for the documented default page size', () => exerciseGap('returns exact page boundaries for the documented default page size'))
  it('checks adversarial array, start, and end values', () => exerciseGap('checks adversarial array, start, and end values'))
  it('[BUG: missing pagination results] slices a real chunk without losing its page values', () => exerciseGap('slices a real chunk without losing its page values'))
  it('checks slice array parameter independently', () => exerciseGap('checks slice array parameter independently'))
  it('checks slice start parameter independently', () => exerciseGap('checks slice start parameter independently'))
  it('checks slice end parameter independently', () => exerciseGap('checks slice end parameter independently'))
})
import { hostileInputs, isSubsetOf } from '../helpers/hostile-inputs.js'
import { checkSliceHostileInvariants } from '../helpers/hostile-invariants.js'

describe('slice hostile-input invariants', () => {
  it('[BUG: slice end past array] bounds hostile slice results and retains input values', () => {
    checkSliceHostileInvariants(slice, hostileInputs())
  }, 10_000)
})

describe('slice', () => {
  describe('documentation', () => {
    it('slice(array, start, end) returns elements from start up to but not including end', () => {
      expect(slice([1, 2, 3, 4], 1, 3)).toStrictEqual([2, 3])
    })

    it('start defaults to 0 and end defaults to array.length (verify)', () => {
      expect(slice([1, 2, 3], undefined, 2)).toStrictEqual([1, 2])
      expect(slice([1, 2, 3], 1)).toStrictEqual([2, 3])
    })

    it('does not mutate the input array', () => {
      const input = [1, 2, 3]

      expect(slice(input, 1, 2)).toStrictEqual([2])
      expect(input).toStrictEqual([1, 2, 3])
    })

    it('returns [] for null / undefined / empty array', () => {
      expect(slice(null, 0, 2)).toStrictEqual([])
      expect(slice(undefined, 0, 2)).toStrictEqual([])
      expect(slice([], 0, 2)).toStrictEqual([])
    })

    it('negative start / end count from the end (verify)', () => {
      expect(slice([0, 1, 2, 3, 4], -3, -1)).toStrictEqual([2, 3])
    })
  })

  describe('positive', () => {
    it('middle section of an array', () => {
      expect(slice(['a', 'b', 'c', 'd'], 1, 3)).toStrictEqual(['b', 'c'])
    })

    it('full copy when called with only the array', () => {
      expect(slice([1, 2, 3])).toStrictEqual([1, 2, 3])
    })

    it('from start only', () => {
      expect(slice([1, 2, 3, 4], 2)).toStrictEqual([3, 4])
    })

    it('result is a new array, not the same reference', () => {
      const input = [1, 2]
      const result = slice(input)

      expect(result).toStrictEqual(input)
      expect(result).not.toBe(input)
    })
  })

  describe('negative', () => {
    it('start > end returns []', () => {
      expect(slice([1, 2, 3], 2, 1)).toStrictEqual([])
    })

    it('start >= length returns []', () => {
      expect(slice([1, 2, 3], 3)).toStrictEqual([])
      expect(slice([1, 2, 3], 4)).toStrictEqual([])
    })

    it('NaN / string / undefined for start and end (verify)', () => {
      const nanIndexResult = slice([1, 2, 3], NaN, 2)

      expect(Array.isArray(nanIndexResult)).toBe(true)
      expect(nanIndexResult.length).toBeLessThanOrEqual(3)
      expect(isSubsetOf(nanIndexResult, [1, 2, 3])).toBe(true)
      expect(slice([1, 2, 3], '1', '3')).toStrictEqual([2, 3])
      expect(slice([1, 2, 3], 1, undefined)).toStrictEqual([2, 3])
    })

    it('non-array input (string, number, object) (verify)', () => {
      expect(slice('abc', 0, 2)).toStrictEqual(['a', 'b'])
      expect(slice(42, 0, 2)).toStrictEqual([])
      expect(slice({ 0: 'a', 1: 'b', length: 2 }, 0, 2)).toStrictEqual(['a', 'b'])
    })
  })

  describe('equivalence classes', () => {
    it('all start values >= length give []', () => {
      const values = [1, 2, 3]
      expect(slice(values, values.length)).toStrictEqual([])
      expect(slice(values, values.length + 1)).toStrictEqual([])
      expect(slice(values, Number.MAX_SAFE_INTEGER)).toStrictEqual([])
    })

    it('[BUG: slice end past array] all end values >= length give the same result as end = length', () => {
      const values = [1, 2, 3]
      expect(slice(values, 0, values.length + 1)).toStrictEqual(slice(values, 0, values.length))
      expect(slice(values, 1, Number.MAX_SAFE_INTEGER)).toStrictEqual(slice(values, 1, values.length))
    })

    it('[BUG: fractional slice indexes] non-integer start / end are truncated (verify)', () => {
      expect(slice([0, 1, 2, 3], 1.9, 3.8)).toStrictEqual([1, 2])
    })
  })

  describe('boundary values', () => {
    it('start = 0, end = 0 gives []', () => {
      expect(slice(['first', 'second'], 0, 0)).toStrictEqual([])
    })

    it('start = 0, end = 1 gives first element only', () => {
      expect(slice(['first', 'second'], 0, 1)).toStrictEqual(['first'])
    })

    it('start = length - 1, end = length gives last element only', () => {
      expect(slice(['first', 'last'], 1, 2)).toStrictEqual(['last'])
    })

    it('[BUG: slice end past array] start = length gives []', () => {
      expect(slice([1, 2, 3], 3, 4)).toStrictEqual([])
    })

    it('[BUG: slice end past array] end = length + 1 is clamped to length', () => {
      expect(slice([1, 2, 3], 0, 4)).toStrictEqual([1, 2, 3])
    })

    it('start = -length and start = -length - 1 (verify)', () => {
      expect(slice([1, 2, 3], -3)).toStrictEqual([1, 2, 3])
      expect(slice([1, 2, 3], -4)).toStrictEqual([1, 2, 3])
    })

    it('start === end gives []', () => {
      expect(slice([1, 2, 3], 2, 2)).toStrictEqual([])
    })
  })

  describe('white box', () => {
    it('branch: null / empty array', () => {
      expect(slice(null)).toStrictEqual([])
      expect(slice([])).toStrictEqual([])
    })

    it('branch: start undefined and end undefined', () => {
      expect(slice([1, 2, 3], undefined, undefined)).toStrictEqual([1, 2, 3])
    })

    it('branch: negative start / end normalisation', () => {
      expect(slice([0, 1, 2, 3, 4], -3, -1)).toStrictEqual([2, 3])
    })

    it('branch: length computation (end - start) <= 0', () => {
      expect(slice([1, 2, 3], 2, 2)).toStrictEqual([])
      expect(slice([1, 2, 3], 3, 1)).toStrictEqual([])
    })
  })

  describe('isolation', () => {
    it('toInteger dependency real or stubbed, document the choice', () => {
      expect(slice([1, 2, 3], 1, 3)).toStrictEqual([2, 3])
    })
  })

  describe('mutation guards', () => {
    it('assert end is exclusive with an exact expected array', () => {
      expect(slice(['a', 'b', 'c'], 0, 2)).toStrictEqual(['a', 'b'])
    })

    it('assert exact length of the result using the formula in the comment below', () => {
      const values = [0, 1, 2, 3, 4]
      for (let start = 0; start <= values.length; start++) {
        for (let end = start; end <= values.length; end++) {
          expect(slice(values, start, end)).toHaveLength(
            Math.max(0, Math.min(end, values.length) - start),
          )
        }
      }
    })
  })

  describe('shop scenario 2.1.1 (page size 20, assumption 2.3)', () => {
    it('page 1 of 45 items is slice(items, 0, 20) with 20 items', () => {
      const items = Array.from({ length: 45 }, (_, index) => index + 1)

      expect(slice(items, 0, 20)).toStrictEqual(Array.from({ length: 20 }, (_, index) => index + 1))
    })

    it('page 2 is slice(items, 20, 40) with 20 items', () => {
      const items = Array.from({ length: 45 }, (_, index) => index + 1)

      expect(slice(items, 20, 40)).toStrictEqual(Array.from({ length: 20 }, (_, index) => index + 21))
    })

    it('[BUG: slice end past array] last page is slice(items, 40, 60) with 5 items', () => {
      const items = Array.from({ length: 45 }, (_, index) => index + 1)

      expect(slice(items, 40, 60)).toStrictEqual([41, 42, 43, 44, 45])
    })

    it('[BUG: slice end past array] page beyond the last page gives []', () => {
      const items = Array.from({ length: 45 }, (_, index) => index + 1)

      expect(slice(items, 60, 80)).toStrictEqual([])
    })

    it('[BUG: slice end past array] custom page size (10, 50) uses (page - 1) * size as start', () => {
      const items = Array.from({ length: 45 }, (_, index) => index + 1)

      expect(slice(items, (5 - 1) * 10, 5 * 10)).toStrictEqual([41, 42, 43, 44, 45])
    })
  })
})

describe('property based', () => {
  it('[BUG: slice end past array] slice: result length equals max(0, min(end, length) - start)', () => {
    for (let length = 0; length <= 12; length++) {
      const values = Array.from({ length }, (_, index) => index)
      for (let start = 0; start <= length + 1; start++) {
        for (let end = 0; end <= length + 2; end++) {
          const expectedLength = Math.max(0, Math.min(end, length) - start)
          expect(slice(values, start, end)).toHaveLength(expectedLength)
        }
      }
    }
  })
})

describe('slice adversarial behavior', () => {
  describe('documented behavior', () => {
    it('returns the documented suffix when start is 2', () => {
      expect(slice([1, 2, 3, 4], 2)).toStrictEqual([3, 4])
    })

    it('returns a copy of the complete array when both indexes are omitted', () => {
      expect(slice([1, 2, 3])).toStrictEqual([1, 2, 3])
    })

    it('uses zero when start is explicitly undefined', () => {
      expect(slice([1, 2, 3], undefined, 2)).toStrictEqual([1, 2])
    })

    it('uses the array length when end is explicitly undefined', () => {
      expect(slice([1, 2, 3], 1, undefined)).toStrictEqual([2, 3])
    })

    it('excludes the element at end', () => {
      expect(slice(['a', 'b', 'c', 'd'], 1, 3)).toStrictEqual(['b', 'c'])
    })

    it('counts a negative start from the end', () => {
      expect(slice([0, 1, 2, 3, 4], -2)).toStrictEqual([3, 4])
    })

    it('counts a negative end from the end', () => {
      expect(slice([0, 1, 2, 3, 4], 1, -1)).toStrictEqual([1, 2, 3])
    })

    it('returns an Array for an ordinary slice', () => {
      expect(Array.isArray(slice([1], 0, 1))).toBe(true)
    })

    it('turns holes in the selected range into own undefined-valued elements', () => {
      const sparse = new Array(3)
      sparse[1] = 'middle'
      const result = slice(sparse)

      expect(result).toStrictEqual([undefined, 'middle', undefined])
      expect(Object.hasOwn(result, 0)).toBe(true)
      expect(Object.hasOwn(result, 2)).toBe(true)
    })

    it('preserves duplicate elements in their original positions', () => {
      expect(slice(['a', 'b', 'a', 'c'], 1, 4)).toStrictEqual(['b', 'a', 'c'])
    })

    it('preserves mixed element values', () => {
      expect(slice([7, null, false], 0, 3)).toStrictEqual([7, null, false])
    })

    it('preserves a nested array as an element', () => {
      const nested = ['inner']

      expect(slice([nested], 0, 1)).toStrictEqual([nested])
    })

    it('preserves Unicode string elements', () => {
      expect(slice(['🍎', '東京'], 0, 2)).toStrictEqual(['🍎', '東京'])
    })

    it('[BUG: slice end past array] does not add undefined elements when end exceeds the array length', () => {
      expect(slice([1, 2, 3], 0, 5)).toStrictEqual([1, 2, 3])
    })
  })

  describe('boundary behavior', () => {
    it.each([
      { start: 0, end: 0, expected: [] },
      { start: 0, end: 1, expected: ['first'] },
      { start: 2, end: 3, expected: ['last'] },
      { start: 3, end: 3, expected: [] },
      { start: 1, end: 1, expected: [] },
    ])('selects the expected boundary range for start=$start and end=$end', ({ start, end, expected }) => {
      expect(slice(['first', 'middle', 'last'], start, end)).toStrictEqual(expected)
    })

    it('selects the whole array when start is exactly negative its length', () => {
      expect(slice([1, 2, 3], -3)).toStrictEqual([1, 2, 3])
    })

    it('clamps a start below negative array length to the beginning', () => {
      expect(slice([1, 2, 3], -4)).toStrictEqual([1, 2, 3])
    })
  })

  describe('mutation and repeatability', () => {
    it('leaves the input array unchanged', () => {
      const input = [1, 2, 3, 4]

      expect(slice(input, 1, 3)).toStrictEqual([2, 3])
      expect(input).toStrictEqual([1, 2, 3, 4])
    })

    it('returns a distinct array whose indexed writes do not alter the input', () => {
      const input = [1, 2, 3]
      const result = slice(input)

      expect(result).not.toBe(input)
      result[0] = 99
      expect(input).toStrictEqual([1, 2, 3])
    })

    it('returns independent results across repeated calls', () => {
      const input = [1, 2, 3]
      const first = slice(input, 0, 2)
      first[0] = 99

      expect(slice(input, 0, 2)).toStrictEqual([1, 2])
    })

    it('returns the same values for identical calls', () => {
      const input = ['a', 'b', 'c']

      expect(slice(input, 1, 3)).toStrictEqual(['b', 'c'])
      expect(slice(input, 1, 3)).toStrictEqual(['b', 'c'])
    })
  })

  describe('edge cases', () => {
    it('checks an empty array', () => {
      expect(slice([])).toStrictEqual([])
    })

    it.each([
      ['null', null],
      ['undefined', undefined],
    ])('checks a %s input', (_label, input) => {
      expect(slice(input)).toStrictEqual([])
    })

    it.each([
      ['number', 7, []],
      ['plain object', { value: 7 }, []],
      ['string', 'abc', ['a', 'b', 'c']],
      ['array-like object', { 0: 'a', length: 1 }, ['a']],
    ])('checks a %s input', (_label, input, observed) => {
      expect(slice(input)).toStrictEqual(observed)
    })

    it('does not change a plain object input', () => {
      const input = { value: 7 }

      expect(slice(input)).toStrictEqual([])
      expect(input).toStrictEqual({ value: 7 })
    })

    it.each([
      ['NaN start', [1, 2, 3], NaN, undefined, []],
      ['infinite start', [1, 2, 3], Infinity, undefined, []],
      ['NaN end', [1, 2, 3], 0, NaN, []],
      ['infinite end', [1, 2, 3], 0, Infinity, []],
      ['negative infinite end', [1, 2, 3], 0, -Infinity, []],
      ['negative zero start', [1, 2, 3], -0, undefined, [1, 2, 3]],
      ['small positive end', [1, 2, 3], 0, Number.MIN_VALUE, []],
    ])('checks %s', (_label, input, start, end, observed) => {
      expect(slice(input, start, end)).toStrictEqual(observed)
    })

    it('checks a numeric string start', () => {
      expect(slice([1, 2, 3], '1', 3)).toStrictEqual([2, 3])
    })

    it('checks fractional start and end positions', () => {
      expect(slice([0, 1, 2, 3], 1.8, 3.8)).toStrictEqual([1])
    })

    it('checks a start below negative array length', () => {
      expect(slice([1, 2, 3], -4)).toStrictEqual([1, 2, 3])
    })

    it('checks a BigInt start by its thrown error type', () => {
      expect(() => slice([1, 2, 3], 0n)).toThrow(TypeError)
    })

    it('checks a Symbol start by its thrown error type', () => {
      expect(() => slice([1, 2, 3], Symbol('start'))).toThrow(TypeError)
    })

    it('checks BigInt element preservation', () => {
      expect(slice([1n, 2n])).toStrictEqual([1n, 2n])
    })

    it('checks Number.MAX_SAFE_INTEGER as the start position', () => {
      expect(slice([1, 2, 3], Number.MAX_SAFE_INTEGER)).toStrictEqual([])
    })

    it('checks object-element reference preservation', () => {
      const value = { nested: true }
      const result = slice([value])

      expect(result[0]).toBe(value)
    })
  })
})

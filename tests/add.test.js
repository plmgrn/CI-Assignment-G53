import { describe, expect, it } from 'vitest'
import add from '../src/add.js'
import reduce from '../src/reduce.js'

/**
 * Tests add's documented JSDoc contract and records observed, undocumented behavior.
 * The JSDoc is the oracle for the documentation suite; observed results are the
 * oracle for the explicitly non-contractual suite. No related issue numbers
 * were found in the repository.
 */

const makeProducts = () => [
  { name: 'Apple', price: 3.5 },
  { name: 'Bread', price: 1.99 },
]

describe('[unit, real dependencies] add', () => {
  describe('documentation (JSDoc contract)', () => {
    it.each([
      [3, 5, 8],
      [6, 4, 10],
    ])('returns the sum of %s and %s', (augend, addend, total) => {
      expect(add(augend, addend)).toBe(total)
    })

    it.each([
      [1.25, 2.5, 3.75],
      [0.1, 0.2, 0.3],
      [3.5, 1.99, 5.49],
    ])('adds decimal values %s and %s', (augend, addend, total) => {
      expect(add(augend, addend)).toBeCloseTo(total, 10)
    })

    it('returns 10 for the documentation example add(6, 4)', () => {
      expect(add(6, 4)).toBe(10)
    })
  })

  describe('positive', () => {
    it.each([
      [7, 3, 10],
      [7, 0, 7],
    ])('adds %s and %s to get %s', (augend, addend, total) => {
      expect(add(augend, addend)).toBe(total)
    })
  })

  describe('negative', () => {
    it.each([
      [-7, -3, -10],
      [7, -3, 4],
    ])('adds %s and %s to get %s', (augend, addend, total) => {
      expect(add(augend, addend)).toBe(total)
    })

    it('returns NaN when adding NaN and a number', () => {
      expect(add(NaN, 3)).toBeNaN()
    })
  })

  describe('equivalence classes', () => {
    it.each([
      [-3, -2],
      [-3, 2],
      [0, 4],
      [2, 3],
    ])('matches integer addition for %s and %s', (augend, addend) => {
      expect(add(augend, addend)).toBe(augend + addend)
    })
  })

  describe('boundary values', () => {
    it.each([
      [0, 0, 0],
      [Number.MAX_SAFE_INTEGER, 1, 9007199254740992],
      [Number.MAX_SAFE_INTEGER, 2, 9007199254740992],
      [Number.MIN_SAFE_INTEGER, -1, -9007199254740992],
      [Number.MAX_VALUE, Number.MAX_VALUE, Infinity],
      [-Number.MAX_VALUE, -Number.MAX_VALUE, -Infinity],
      [Infinity, Infinity, Infinity],
      [Infinity, -Infinity, NaN],
    ])('adds boundary values %s and %s', (augend, addend, total) => {
      expect(add(augend, addend)).toBe(total)
    })

    it('returns negative zero when adding negative zeros', () => {
      expect(Object.is(add(-0, -0), -0)).toBe(true)
    })

    it('0.1 + 0.2 is approximately 0.3 (floating point)', () => {
      expect(add(0.1, 0.2)).toBeCloseTo(0.3, 10)
    })
  })

  describe('undocumented behaviour (current behaviour, not a requirement)', () => {
    it.each([
      [[], 0],
      [[5], 5],
      [[1, 2, 3], 3],
    ])('returns the observed result for argument list #%#', (args, result) => {
      expect(add(...args)).toBe(result)
    })

    it.each([
      [7, undefined, 7],
      [undefined, 4, 4],
    ])('uses the observed result for %s and %s', (augend, addend, result) => {
      expect(add(augend, addend)).toBe(result)
    })

    it('concatenates two strings instead of adding them', () => {
      expect(add('6', '4')).toBe('64')
    })

    it.each([
      [undefined, undefined, 0],
      [undefined, null, null],
      [null, undefined, null],
      [null, null, 0],
      [null, 3, 3],
      [3, null, 3],
    ])('returns the observed result for %s and %s', (augend, addend, result) => {
      expect(add(augend, addend)).toBe(result)
    })

    it.each([
      ['6', 4, '64'],
      [6, '4', '64'],
    ])('concatenates mixed string and number inputs %s and %s', (augend, addend, result) => {
      expect(add(augend, addend)).toBe(result)
    })

    it('returns NaN for an object and an array', () => {
      expect(add({}, [])).toBeNaN()
    })

    it('concatenates two numeric strings instead of adding them', () => {
      expect(add('2', '3')).toBe('23')
    })

    it.each([
      [true, 1, 2],
      ['', 5, '5'],
      ['a', 1, 'a1'],
    ])('returns the observed result for %s and %s', (augend, addend, result) => {
      expect(add(augend, addend)).toBe(result)
    })

    it('converts an array input without modifying it', () => {
      const values = [2]
      const before = [...values]

      expect(add(values, 3)).toBe(5)
      expect(values).toEqual(before)
    })

    it('returns positive zero when adding negative zero and positive zero', () => {
      expect(Object.is(add(-0, 0), -0)).toBe(false)
      expect(add(-0, 0)).toBe(0)
    })

    it.each([
      [NaN, undefined],
      [NaN, NaN],
    ])('returns NaN for %s and %s', (augend, addend) => {
      expect(add(augend, addend)).toBeNaN()
    })

    it('throws TypeError for BigInt operands (open behavior question)', () => {
      // Should BigInt inputs be supported, or explicitly documented as invalid?
      expect(() => add(1n, 2n)).toThrow(TypeError)
    })
  })

  describe('table-driven properties', () => {
    it.each([
      [-100, -10],
      [-100, -1],
      [-100, 0],
      [-100, 1],
      [-100, 10],
      [-1, -10],
      [-1, -1],
      [-1, 0],
      [-1, 1],
      [-1, 10],
      [0, -10],
      [0, -1],
      [0, 0],
      [0, 1],
      [0, 10],
      [1, -10],
      [1, -1],
      [1, 0],
      [1, 1],
      [1, 10],
      [2.5, -10],
      [2.5, -1],
      [2.5, 0],
      [2.5, 1],
      [2.5, 10],
      [100, -10],
      [100, -1],
      [100, 0],
      [100, 1],
      [100, 10],
    ])('is commutative and has identity/inverse for %s and %s', (a, b) => {
      expect(add(a, b)).toBe(add(b, a))
      expect(add(a, 0)).toBe(a)
      expect(add(a, -a)).toBe(0)
    })
  })
})

describe('[integration, real dependencies] shop scenario 2.1.2', () => {
  it('sums makeProducts() prices using reduce and add', () => {
    const total = reduce(makeProducts(), (sum, product) => add(sum, product.price), 0)

    expect(total).toBeCloseTo(5.49, 10)
  })

  it('documents that 0.1 + 0.2 is not exactly 0.3 for float prices', () => {
    expect(add(0.1, 0.2)).not.toBe(0.3)
  })
})

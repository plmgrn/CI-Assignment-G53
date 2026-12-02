import { describe, expect, it } from 'vitest'
import clamp from '../src/clamp.js'

describe('clamp', () => {
  describe('documentation', () => {
    it('clamp(-10, -5, 5) is -5', () => {
      expect(clamp(-10, -5, 5)).toBe(-5)
    })
    it('clamp(10, -5, 5) is 5', () => {
      expect(clamp(10, -5, 5)).toBe(5)
    })
    it('number inside the range is returned unchanged', () => {
      expect(clamp(2, -5, 5)).toBe(2)
    })
    //undefined behavior
    it('two argument form clamp(number, upper) works', () => {
      expect(clamp(5, 10)).toBe(5)
    })
  })

  describe('positive', () => {
    it('value below lower returns lower', () => {
      expect(clamp(-6, -5, 5)).toBe(-5)
    })
    it('value above upper returns upper', () => {
      expect(clamp(6, -5, 5)).toBe(5)
    })
    it('value inside range returns value', () => {
      expect(clamp(2, -5, 5)).toBe(2)
    })
    it('decimal values: clamp(0.5, 0.01, 99.99)', () => {
      expect(clamp(0.5, 0.01, 99.99)).toBe(0.5)
    })
  })

  describe('negative', () => {
    //undefined behavior
    it('NaN number gives NaN', () => {
      expect(clamp(NaN, -5, 5)).toBeNaN()
    })
    //undefined behavior
    it('NaN lower or upper', () => {
      expect(clamp(3, NaN, 5)).toBe(3)
      expect(clamp(3, -5, NaN)).toBe(0)
    })
    //undefined behavior
    it('non-numeric string number', () => {
      expect(clamp('not a number', -5, 5)).toBeNaN()
    })
    //undefined behavior
    it('undefined / null number', () => {
      expect(clamp(undefined, -5, 5)).toBeNaN()
      expect(clamp(null, -5, 5)).toBe(0)
    })
  })

  describe('equivalence classes', () => {
    it('all values below lower map to lower', () => {
      for (const value of [-100, -6, -5.01]) {
        expect(clamp(value, -5, 5)).toBe(-5)
      }
    })
    it('all values above upper map to upper', () => {
      for (const value of [5.01, 6, 100]) {
        expect(clamp(value, -5, 5)).toBe(5)
      }
    })
    //undefined behavior
    it('numeric strings behave like numbers', () => {
      expect(clamp('2', '-5', '5')).toBe(2)
    })
  })

  describe('boundary values', () => {
    it('number === lower returns lower', () => {
      expect(clamp(-5, -5, 5)).toBe(-5)
    })
    it('number === upper returns upper', () => {
      expect(clamp(5, -5, 5)).toBe(5)
    })
    it('number just below lower (lower - 0.01) returns lower', () => {
      expect(clamp(-5.01, -5, 5)).toBe(-5)
    })
    it('number just above upper (upper + 0.01) returns upper', () => {
      expect(clamp(5.01, -5, 5)).toBe(5)
    })
    it('lower === upper always returns that value', () => {
      for (const value of [-10, 0, 10]) {
        expect(clamp(value, 3, 3)).toBe(3)
      }
    })
    //undefined behavior
    it('lower > upper', () => {
      expect(clamp(7, 10, -5)).toBe(7)
    })
    it('Infinity and -Infinity as number, and as bounds', () => {
      expect(clamp(Infinity, -5, 5)).toBe(5)
      expect(clamp(-Infinity, -5, 5)).toBe(-5)
      expect(clamp(3, -Infinity, Infinity)).toBe(3)
    })
    it('0 and -0 as bounds', () => {
      expect(clamp(-1, 0, 5)).toBe(0)
      expect(Object.is(clamp(1, -5, -0), -0)).toBe(true)
    })
  })

  describe('white box', () => {
    it('branch: upper undefined shifts lower into upper', () => {
      expect(clamp(5, 10)).toBe(5)
    })
    it('branch: number <= upper false vs true', () => {
      expect(clamp(2, -5, 5)).toBe(2)
      expect(clamp(6, -5, 5)).toBe(5)
    })
    it('branch: number >= lower false vs true', () => {
      expect(clamp(-6, -5, 5)).toBe(-5)
      expect(clamp(2, -5, 5)).toBe(2)
    })
    //undefined behavior
    it('branch: NaN conversion of bounds', () => {
      expect(clamp(3, NaN, 5)).toBe(3)
      expect(clamp(3, -5, NaN)).toBe(0)
    })
  })

  describe('isolation', () => {
    it('toNumber dependency is real or stubbed, decide and document (stub via vi.mock to test pure clamp logic)', () => {
      // clamp uses native numeric coercion and has no toNumber module dependency.
      expect(clamp(2, -5, 5)).toBe(2)
    })
  })

  describe('mutation guards', () => {
    it('test every comparison on both sides of the boundary, so < vs <= mutants are caught', () => {
      expect(clamp(-5.01, -5, 20)).toBe(-5)
      expect(clamp(-5, -5, 20)).toBe(-5)
      expect(clamp(20, -5, 20)).toBe(20)
      expect(clamp(20.01, -5, 20)).toBe(20)
    })
    it('assert lower and upper are not swapped, using asymmetric ranges like (-5, 20)', () => {
      expect(clamp(-10, -5, 20)).toBe(-5)
      expect(clamp(25, -5, 20)).toBe(20)
      expect(clamp(3, -5, 20)).toBe(3)
    })
  })

  describe('shop scenario', () => {
    it('price filter limits stay in the 0 to max range', () => {
      expect(clamp(-1, 0, 100)).toBe(0)
      expect(clamp(50, 0, 100)).toBe(50)
      expect(clamp(101, 0, 100)).toBe(100)
    })
    it('quantity stays within allowed min / max (if the shop defines them)', () => {
      const minimumQuantity = 1
      const maximumQuantity = 10

      expect(clamp(0, minimumQuantity, maximumQuantity)).toBe(minimumQuantity)
      expect(clamp(5, minimumQuantity, maximumQuantity)).toBe(5)
      expect(clamp(11, minimumQuantity, maximumQuantity)).toBe(maximumQuantity)
    })
  })
})

describe('property based', () => {
  it('clamp: result is always >= lower and <= upper for lower <= upper', () => {
    for (const [lower, upper] of [[-5, 5], [0, 0], [1, 10]]) {
      for (const value of [-100, lower, (lower + upper) / 2, upper, 100]) {
        const result = clamp(value, lower, upper)

        expect(result).toBeGreaterThanOrEqual(lower)
        expect(result).toBeLessThanOrEqual(upper)
      }
    }
  })
})

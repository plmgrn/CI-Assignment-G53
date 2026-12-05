import { describe, expect, it } from 'vitest'
import clamp from '../src/clamp.js'

describe('clamp', () => {
  describe('documented behavior', () => {
    it('returns the lower bound when the number is below it', () => {
      // Source: src/clamp.js JSDoc example; values below the inclusive range clamp to lower.
      expect(clamp(-10, -5, 5)).toBe(-5)
    })

    it('returns the upper bound when the number is above it', () => {
      // Source: src/clamp.js JSDoc example; values above the inclusive range clamp to upper.
      expect(clamp(10, -5, 5)).toBe(5)
    })

    it('returns an in-range number unchanged', () => {
      // Source: src/clamp.js JSDoc; clamp confines values to the inclusive bounds.
      expect(clamp(2, -5, 5)).toBe(2)
    })

    it('returns a decimal that is inside the range unchanged', () => {
      // Source: src/clamp.js JSDoc; numbers inside the inclusive bounds remain in range.
      expect(clamp(0.5, 0.01, 99.99)).toBe(0.5)
    })

    it('returns the lower bound for another value below the range', () => {
      // Source: src/clamp.js JSDoc; values below the inclusive range clamp to lower.
      expect(clamp(-6, -5, 5)).toBe(-5)
    })

    it('returns the upper bound for another value above the range', () => {
      // Source: src/clamp.js JSDoc; values above the inclusive range clamp to upper.
      expect(clamp(6, -5, 5)).toBe(5)
    })

    it('accepts a number equal to the lower bound', () => {
      // Source: src/clamp.js JSDoc; the bounds are inclusive.
      expect(clamp(-5, -5, 5)).toBe(-5)
    })

    it('accepts a number equal to the upper bound', () => {
      // Source: src/clamp.js JSDoc; the bounds are inclusive.
      expect(clamp(5, -5, 5)).toBe(5)
    })

    it('returns the shared bound when lower and upper are equal', () => {
      // Source: src/clamp.js JSDoc; the inclusive interval with equal bounds contains only that bound.
      expect(clamp(0, 3, 3)).toBe(3)
    })

    it('clamps a decimal just above the upper bound to the upper bound', () => {
      // Source: src/clamp.js JSDoc; values above the inclusive range clamp to upper.
      expect(clamp(0.30000000000000004, 0, 0.3)).toBe(0.3)
    })

    it('clamps a very large number to the upper bound', () => {
      // Source: src/clamp.js JSDoc; values above the inclusive range clamp to upper.
      expect(clamp(Number.MAX_SAFE_INTEGER, -5, 5)).toBe(5)
    })

    it('clamps a very small negative number to the lower bound', () => {
      // Source: src/clamp.js JSDoc; values below the inclusive range clamp to lower.
      expect(clamp(-Number.MIN_VALUE, 0, 1)).toBe(0)
    })

    it('preserves a very small positive number inside the range', () => {
      // Source: src/clamp.js JSDoc; numbers inside the inclusive bounds remain in range.
      expect(clamp(Number.MIN_VALUE, 0, 1)).toBe(Number.MIN_VALUE)
    })

    it('clamps values just below the lower boundary to the lower bound', () => {
      // Source: src/clamp.js JSDoc; values below the inclusive range clamp to lower.
      expect(clamp(-5.01, -5, 5)).toBe(-5)
    })

    it('clamps values just above the upper boundary to the upper bound', () => {
      // Source: src/clamp.js JSDoc; values above the inclusive range clamp to upper.
      expect(clamp(5.01, -5, 5)).toBe(5)
    })

    it('clamps values from below a zero lower bound to zero', () => {
      // Source: src/clamp.js JSDoc; values below the inclusive range clamp to lower.
      expect(clamp(-1, 0, 5)).toBe(0)
    })

    it('clamps positive infinity to a finite upper bound', () => {
      // Source: src/clamp.js JSDoc; positive infinity is above this numeric range.
      expect(clamp(Infinity, -5, 5)).toBe(5)
    })

    it('clamps negative infinity to a finite lower bound', () => {
      // Source: src/clamp.js JSDoc; negative infinity is below this numeric range.
      expect(clamp(-Infinity, -5, 5)).toBe(-5)
    })

    it('returns an in-range number when both bounds are infinite', () => {
      // Source: src/clamp.js JSDoc; a number between the inclusive bounds remains in range.
      expect(clamp(3, -Infinity, Infinity)).toBe(3)
    })

    it('returns a number for numeric arguments', () => {
      // Source: src/clamp.js @returns {number}.
      expect(typeof clamp(-10, -5, 5)).toBe('number')
    })

    it('clamps several values below the lower bound to that bound', () => {
      // Source: src/clamp.js JSDoc; values below the inclusive range clamp to lower.
      for (const number of [-100, -6, -5.01]) {
        expect(clamp(number, -5, 5)).toBe(-5)
      }
    })

    it('clamps several values above the upper bound to that bound', () => {
      // Source: src/clamp.js JSDoc; values above the inclusive range clamp to upper.
      for (const number of [5.01, 6, 100]) {
        expect(clamp(number, -5, 5)).toBe(5)
      }
    })

    it('clamps correctly with asymmetric bounds', () => {
      // Source: src/clamp.js JSDoc; the supplied lower and upper bounds define the inclusive range.
      expect(clamp(-10, -5, 20)).toBe(-5)
      expect(clamp(25, -5, 20)).toBe(20)
      expect(clamp(3, -5, 20)).toBe(3)
    })

    it('keeps values within an application-provided nonnegative range', () => {
      // Source: src/clamp.js JSDoc; values are confined to the inclusive numeric bounds.
      expect(clamp(-1, 0, 100)).toBe(0)
      expect(clamp(50, 0, 100)).toBe(50)
      expect(clamp(101, 0, 100)).toBe(100)
    })

    it('keeps values within an application-provided quantity range', () => {
      // Source: src/clamp.js JSDoc; values are confined to the inclusive numeric bounds.
      expect(clamp(0, 1, 10)).toBe(1)
      expect(clamp(5, 1, 10)).toBe(5)
      expect(clamp(11, 1, 10)).toBe(10)
    })

    it('always returns a value within ordered bounds', () => {
      // Source: src/clamp.js JSDoc; the result is constrained to the inclusive bounds.
      for (const [lower, upper] of [[-5, 5], [0, 0], [1, 10]]) {
        for (const number of [-100, lower, (lower + upper) / 2, upper, 100]) {
          const result = clamp(number, lower, upper)

          expect(result).toBeGreaterThanOrEqual(lower)
          expect(result).toBeLessThanOrEqual(upper)
        }
      }
    })

    it('returns the mathematically clamped result for representative ordered ranges', () => {
      // Source: src/clamp.js JSDoc; clamp confines the input to the inclusive lower and upper bounds.
      for (const [lower, upper] of [[-5, 5], [0, 0], [1, 10]]) {
        for (const number of [-100, lower, (lower + upper) / 2, upper, 100]) {
          expect(clamp(number, lower, upper)).toBe(Math.min(Math.max(number, lower), upper))
        }
      }
    })
  })

  describe('characterization (undocumented, not a requirement)', () => {
    it('returns NaN when the number is NaN', () => {
      // Characterization: records the current result; NaN input behavior is undocumented.
      expect(clamp(NaN, -5, 5)).toBeNaN()
    })

    it('uses zero as the result when the lower bound is NaN', () => {
      // Characterization: records the current result; NaN bound behavior is undocumented.
      expect(clamp(3, NaN, 5)).toBe(0)
    })

    it('returns the lower bound when the upper bound is NaN', () => {
      // Characterization: records the current result; NaN bound behavior is undocumented.
      expect(clamp(3, -5, NaN)).toBe(-5)
    })

    it('returns NaN when the number is undefined', () => {
      // Characterization: records the current result; undefined input behavior is undocumented.
      expect(clamp(undefined, -5, 5)).toBeNaN()
    })

    it('returns the lower bound when the number is null', () => {
      // Characterization: records the current result; null input behavior is undocumented.
      expect(clamp(null, -5, 5)).toBe(-5)
    })

    it('coerces numeric strings before clamping', () => {
      // Characterization: records the current result; string input behavior is undocumented.
      expect(clamp('2', '-5', '5')).toBe(-5)
    })

    it('returns NaN for a nonnumeric string number', () => {
      // Characterization: records the current result; string input behavior is undocumented.
      expect(clamp('not a number', -5, 5)).toBeNaN()
    })

    it('returns zero when all three arguments are null', () => {
      // Characterization: records the current result; null argument behavior is undocumented.
      expect(clamp(null, null, null)).toBe(0)
    })

    it('uses the two-argument form as number and lower bound', () => {
      // Characterization: records the current result; the JSDoc specifies three arguments.
      expect(clamp(5, 10)).toBe(5)
    })

    it('returns NaN when called without arguments', () => {
      // Characterization: records the current result; omitted arguments are undocumented.
      expect(clamp()).toBeNaN()
    })

    it('returns the number when lower is greater than upper', () => {
      // Characterization: records the current result; reversed bounds are undocumented.
      expect(clamp(7, 10, -5)).toBe(7)
    })

    it('coerces an empty array used as the number to the lower bound', () => {
      // Characterization: records the current result; arrays are outside the documented number type.
      expect(clamp([], -5, 5)).toBe(-5)
    })

    it('coerces a one-element array used as the number to the lower bound', () => {
      // Characterization: records the current result; arrays are outside the documented number type.
      expect(clamp([2], -5, 5)).toBe(-5)
    })

    it('returns NaN for a multi-element array used as the number', () => {
      // Characterization: records the current result; arrays are outside the documented number type.
      expect(clamp([1, 2], -5, 5)).toBeNaN()
    })

    it('coerces a sparse array used as the number to the lower bound', () => {
      // Characterization: records the current result; sparse arrays are outside the documented number type.
      expect(clamp(Array(1), -5, 5)).toBe(-5)
    })

    it('coerces a nested array used as the number to the lower bound', () => {
      // Characterization: records the current result; nested arrays are outside the documented number type.
      expect(clamp([[2]], -5, 5)).toBe(-5)
    })

    it('returns NaN for an array-like object used as the number', () => {
      // Characterization: records the current result; object input is outside the documented number type.
      expect(clamp({ 0: 2, length: 1 }, -5, 5)).toBeNaN()
    })

    it('coerces an object with a numeric valueOf result to the lower bound', () => {
      // Characterization: records the current result; object input is outside the documented number type.
      expect(clamp({ valueOf: () => 2 }, -5, 5)).toBe(-5)
    })

    it('propagates an error thrown by an object numeric-coercion hook', () => {
      // Characterization: records the current result; object input behavior is undocumented.
      const error = new Error('coercion failed')
      const number = { valueOf: () => { throw error } }

      expect(() => clamp(number, -5, 5)).toThrow(error)
    })

    it('throws TypeError for a Symbol number', () => {
      // Characterization: records the current result; Symbol input behavior is undocumented.
      expect(() => clamp(Symbol('number'), -5, 5)).toThrow(TypeError)
    })

    it('throws TypeError for a BigInt number', () => {
      // Characterization: records the current result; BigInt input behavior is undocumented.
      expect(() => clamp(1n, -5, 5)).toThrow(TypeError)
    })

    it('returns NaN for a Unicode string used as the number', () => {
      // Characterization: records the current result; string input behavior is undocumented.
      expect(clamp('🧪', -5, 5)).toBeNaN()
    })

    it('leaves a frozen array used as the number unchanged', () => {
      // Characterization: records the current result and input state; arrays are outside the documented number type.
      const number = Object.freeze([1, 2])

      expect(clamp(number, -5, 5)).toBeNaN()
      expect(number).toEqual([1, 2])
    })

    it('produces the same result after an intervening call with different arguments', () => {
      // Characterization: records current outputs to probe determinism and shared state; reversed bounds are undocumented.
      expect(clamp(7, 10, -5)).toBe(7)
      expect(clamp(2, -5, 5)).toBe(-5)
      expect(clamp(7, 10, -5)).toBe(7)
    })

    it('returns the lower bound for negative zero within a symmetric range', () => {
      // Characterization: records the current result; signed-zero behavior is undocumented.
      expect(clamp(-0, -1, 1)).toBe(-1)
    })

    it('returns the lower bound for a positive number with negative zero as upper bound', () => {
      // Characterization: records the current result; signed-zero bound behavior is undocumented.
      expect(clamp(1, -5, -0)).toBe(-5)
    })

    it('returns NaN for an array containing mixed element types', () => {
      // Characterization: records the current result; arrays are outside the documented number type.
      expect(clamp([1, '2'], -5, 5)).toBeNaN()
    })

    it('returns NaN for an array containing duplicate values', () => {
      // Characterization: records the current result; arrays are outside the documented number type.
      expect(clamp([1, 1], -5, 5)).toBeNaN()
    })

    it('leaves a frozen numeric-coercible object unchanged', () => {
      // Characterization: records the current result and input state; object input is outside the documented number type.
      const number = Object.freeze({
        value: 2,
        valueOf() {
          return this.value
        },
      })

      expect(clamp(number, -5, 5)).toBe(-5)
      expect(number).toEqual({ value: 2, valueOf: number.valueOf })
    })

    it('returns NaN when a numeric-coercion hook returns an object', () => {
      // Characterization: records the current result; object input behavior is undocumented.
      expect(clamp({ valueOf: () => ({}) }, -5, 5)).toBeNaN()
    })

    it('returns the same observed output when the same input is clamped twice', () => {
      // Characterization: records current outputs to probe determinism and idempotency; normal result is undocumented here.
      const firstResult = clamp(10, -5, 5)

      expect(firstResult).toBe(-5)
      expect(clamp(firstResult, -5, 5)).toBe(-5)
    })
  })
})

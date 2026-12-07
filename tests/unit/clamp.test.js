import { describe, expect, it } from 'vitest'
import clamp from '../../src/clamp.js'
import { hostileInputs } from '../helpers/hostile-inputs.js'
import { checkClampHostileInvariants } from '../helpers/hostile-invariants.js'
import { exerciseGap } from '../helpers/gap-fill.js'

describe('clamp gap-fill coverage', () => {
  it('[BUG: incorrect price clamping] honors inclusive lower and upper search-price limits', () => exerciseGap('honors inclusive lower and upper search-price limits'))
  it('checks adversarial values and argument order for every clamp parameter', () => exerciseGap('checks adversarial values and argument order for every clamp parameter'))
  it('[BUG: incorrect price clamping] clamps a real parsed amount after toNumber conversion', () => exerciseGap('clamps a real parsed amount after toNumber conversion'))
  it('checks clamp number parameter independently', () => exerciseGap('checks clamp number parameter independently'))
  it('checks clamp lower-bound parameter independently', () => exerciseGap('checks clamp lower-bound parameter independently'))
  it('checks clamp upper-bound parameter independently', () => exerciseGap('checks clamp upper-bound parameter independently'))
})

describe('clamp hostile-input invariants', () => {
  it('[BUG: incorrect price clamping] keeps finite hostile numeric values inside the bounds', () => {
    checkClampHostileInvariants(clamp, hostileInputs())
  }, 10_000)
})

describe('clamp', () => {
  describe('documented behavior', () => {
    it('returns the lower bound when the number is below it', () => {
      expect(clamp(-10, -5, 5)).toBe(-5)
    })

    it('[BUG: incorrect price clamping] returns the upper bound when the number is above it', () => {
      expect(clamp(10, -5, 5)).toBe(5)
    })

    it('[BUG: incorrect price clamping] returns an in-range number unchanged', () => {
      expect(clamp(2, -5, 5)).toBe(2)
    })

    it('[BUG: incorrect price clamping] returns a decimal that is inside the range unchanged', () => {
      expect(clamp(0.5, 0.01, 99.99)).toBe(0.5)
    })

    it('returns the lower bound for another value below the range', () => {
      expect(clamp(-6, -5, 5)).toBe(-5)
    })

    it('[BUG: incorrect price clamping] returns the upper bound for another value above the range', () => {
      expect(clamp(6, -5, 5)).toBe(5)
    })

    it('accepts a number equal to the lower bound', () => {
      expect(clamp(-5, -5, 5)).toBe(-5)
    })

    it('[BUG: incorrect price clamping] accepts a number equal to the upper bound', () => {
      expect(clamp(5, -5, 5)).toBe(5)
    })

    it('returns the shared bound when lower and upper are equal', () => {
      expect(clamp(0, 3, 3)).toBe(3)
    })

    it('[BUG: incorrect price clamping] clamps a decimal just above the upper bound to the upper bound', () => {
      expect(clamp(0.30000000000000004, 0, 0.3)).toBe(0.3)
    })

    it('[BUG: incorrect price clamping] clamps a very large number to the upper bound', () => {
      expect(clamp(Number.MAX_SAFE_INTEGER, -5, 5)).toBe(5)
    })

    it('clamps a very small negative number to the lower bound', () => {
      expect(clamp(-Number.MIN_VALUE, 0, 1)).toBe(0)
    })

    it('[BUG: incorrect price clamping] preserves a very small positive number inside the range', () => {
      expect(clamp(Number.MIN_VALUE, 0, 1)).toBe(Number.MIN_VALUE)
    })

    it('clamps values just below the lower boundary to the lower bound', () => {
      expect(clamp(-5.01, -5, 5)).toBe(-5)
    })

    it('[BUG: incorrect price clamping] clamps values just above the upper boundary to the upper bound', () => {
      expect(clamp(5.01, -5, 5)).toBe(5)
    })

    it('clamps values from below a zero lower bound to zero', () => {
      expect(clamp(-1, 0, 5)).toBe(0)
    })

    it('[BUG: incorrect price clamping] clamps positive infinity to a finite upper bound', () => {
      expect(clamp(Infinity, -5, 5)).toBe(5)
    })

    it('clamps negative infinity to a finite lower bound', () => {
      expect(clamp(-Infinity, -5, 5)).toBe(-5)
    })

    it('[BUG: incorrect price clamping] returns an in-range number when both bounds are infinite', () => {
      expect(clamp(3, -Infinity, Infinity)).toBe(3)
    })

    it('returns a number for numeric arguments', () => {
      expect(typeof clamp(-10, -5, 5)).toBe('number')
    })

    it('clamps several values below the lower bound to that bound', () => {
      for (const number of [-100, -6, -5.01]) {
        expect(clamp(number, -5, 5)).toBe(-5)
      }
    })

    it('[BUG: incorrect price clamping] clamps several values above the upper bound to that bound', () => {
      for (const number of [5.01, 6, 100]) {
        expect(clamp(number, -5, 5)).toBe(5)
      }
    })

    it('[BUG: incorrect price clamping] clamps correctly with asymmetric bounds', () => {
      expect(clamp(-10, -5, 20)).toBe(-5)
      expect(clamp(25, -5, 20)).toBe(20)
      expect(clamp(3, -5, 20)).toBe(3)
    })

    it('[BUG: incorrect price clamping] keeps values within an application-provided nonnegative range', () => {
      expect(clamp(-1, 0, 100)).toBe(0)
      expect(clamp(50, 0, 100)).toBe(50)
      expect(clamp(101, 0, 100)).toBe(100)
    })

    it('[BUG: incorrect price clamping] keeps values within an application-provided quantity range', () => {
      expect(clamp(0, 1, 10)).toBe(1)
      expect(clamp(5, 1, 10)).toBe(5)
      expect(clamp(11, 1, 10)).toBe(10)
    })

    it('always returns a value within ordered bounds', () => {
      for (const [lower, upper] of [[-5, 5], [0, 0], [1, 10]]) {
        for (const number of [-100, lower, (lower + upper) / 2, upper, 100]) {
          const result = clamp(number, lower, upper)

          expect(result).toBeGreaterThanOrEqual(lower)
          expect(result).toBeLessThanOrEqual(upper)
        }
      }
    })

    it('[BUG: incorrect price clamping] returns the mathematically clamped result for representative ordered ranges', () => {
      for (const [lower, upper] of [[-5, 5], [0, 0], [1, 10]]) {
        for (const number of [-100, lower, (lower + upper) / 2, upper, 100]) {
          expect(clamp(number, lower, upper)).toBe(Math.min(Math.max(number, lower), upper))
        }
      }
    })
  })

  describe('edge cases', () => {
    it('returns NaN when the number is NaN', () => {
      expect(clamp(NaN, -5, 5)).toBeNaN()
    })

    it('[BUG: incorrect price clamping] leaves an in-range number unchanged when the lower bound is NaN', () => {
      expect(clamp(3, NaN, 5)).toBe(3)
    })

    it('[BUG: incorrect price clamping] clamps to zero when the upper bound is NaN', () => {
      expect(clamp(3, -5, NaN)).toBe(0)
    })

    it('returns NaN when the number is undefined', () => {
      expect(clamp(undefined, -5, 5)).toBeNaN()
    })

    it('[BUG: incorrect price clamping] coerces a null number to zero', () => {
      expect(clamp(null, -5, 5)).toBe(0)
    })

    it('[BUG: incorrect price clamping] coerces numeric strings before clamping', () => {
      expect(clamp('2', '-5', '5')).toBe(2)
    })

    it('returns NaN for a nonnumeric string number', () => {
      expect(clamp('not a number', -5, 5)).toBeNaN()
    })

    it('returns zero when all three arguments are null', () => {
      expect(clamp(null, null, null)).toBe(0)
    })

    it('[BUG: incorrect price clamping] uses the two-argument form as number and lower bound', () => {
      expect(clamp(5, 10)).toBe(10)
    })

    it('returns NaN when called without arguments', () => {
      expect(clamp()).toBeNaN()
    })

    it('[BUG: incorrect price clamping] returns the lower bound when the bounds are reversed', () => {
      expect(clamp(7, 10, -5)).toBe(10)
    })

    it('[BUG: incorrect price clamping] coerces an empty array used as the number to zero', () => {
      expect(clamp([], -5, 5)).toBe(0)
    })

    it('[BUG: incorrect price clamping] coerces a one-element array used as the number to its numeric value', () => {
      expect(clamp([2], -5, 5)).toBe(2)
    })

    it('returns NaN for a multi-element array used as the number', () => {
      expect(clamp([1, 2], -5, 5)).toBeNaN()
    })

    it('[BUG: incorrect price clamping] coerces a sparse array used as the number to zero', () => {
      expect(clamp(Array(1), -5, 5)).toBe(0)
    })

    it('[BUG: incorrect price clamping] coerces a nested array used as the number to its numeric value', () => {
      expect(clamp([[2]], -5, 5)).toBe(2)
    })

    it('returns NaN for an array-like object used as the number', () => {
      expect(clamp({ 0: 2, length: 1 }, -5, 5)).toBeNaN()
    })

    it('[BUG: incorrect price clamping] coerces an object with a numeric valueOf result to its numeric value', () => {
      expect(clamp({ valueOf: () => 2 }, -5, 5)).toBe(2)
    })

    it('propagates an error thrown by an object numeric-coercion hook', () => {
      const error = new Error('coercion failed')
      const number = { valueOf: () => { throw error } }

      expect(() => clamp(number, -5, 5)).toThrow(error)
    })

    it('throws TypeError for a Symbol number', () => {
      expect(() => clamp(Symbol('number'), -5, 5)).toThrow(TypeError)
    })

    it('throws TypeError for a BigInt number', () => {
      expect(() => clamp(1n, -5, 5)).toThrow(TypeError)
    })

    it('returns NaN for a Unicode string used as the number', () => {
      expect(clamp('🧪', -5, 5)).toBeNaN()
    })

    it('leaves a frozen array used as the number unchanged', () => {
      const number = Object.freeze([1, 2])

      expect(clamp(number, -5, 5)).toBeNaN()
      expect(number).toEqual([1, 2])
    })

    it('[BUG: incorrect price clamping] produces the same result after an intervening call with different arguments', () => {
      expect(clamp(7, 10, -5)).toBe(10)
      expect(clamp(2, -5, 5)).toBe(2)
      expect(clamp(7, 10, -5)).toBe(10)
    })

    it('[BUG: incorrect price clamping] preserves negative zero within a symmetric range', () => {
      expect(clamp(-0, -1, 1)).toBe(-0)
    })

    it('[BUG: incorrect price clamping] returns negative zero when it is the upper bound', () => {
      expect(clamp(1, -5, -0)).toBe(-0)
    })

    it('returns NaN for an array containing mixed element types', () => {
      expect(clamp([1, '2'], -5, 5)).toBeNaN()
    })

    it('returns NaN for an array containing duplicate values', () => {
      expect(clamp([1, 1], -5, 5)).toBeNaN()
    })

    it('[BUG: incorrect price clamping] leaves a frozen numeric-coercible object unchanged', () => {
      const number = Object.freeze({
        value: 2,
        valueOf() {
          return this.value
        },
      })

      expect(clamp(number, -5, 5)).toBe(2)
      expect(number).toEqual({ value: 2, valueOf: number.valueOf })
    })

    it('returns NaN when a numeric-coercion hook returns an object', () => {
      expect(clamp({ valueOf: () => ({}) }, -5, 5)).toBeNaN()
    })

    it('[BUG: incorrect price clamping] returns the same observed output when the same input is clamped twice', () => {
      const firstResult = clamp(10, -5, 5)

      expect(firstResult).toBe(5)
      expect(clamp(firstResult, -5, 5)).toBe(5)
    })
  })
})

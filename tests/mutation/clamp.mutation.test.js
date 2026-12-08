import { describe, expect, it } from 'vitest'
import clamp from '../../src/clamp.js'

describe('clamp', () => {
  it.each([
    { label: 'clamps -10 to the inclusive interval [-5, 5]', number: -10, lower: -5, upper: 5, expected: -5 },
    { label: 'clamps 0 to the inclusive interval [0, 0]', number: 0, lower: 0, upper: 0, expected: 0 },
  ])('$label', ({ number, lower, upper, expected }) => {
    expect(clamp(number, lower, upper)).toBe(expected)
  })

  it('propagates a NaN input number', () => {
    expect(clamp(NaN, -5, 5)).toBeNaN()
  })

  it('treats a NaN lower bound as zero', () => {
    // With every value zero the result is 0 under any bound ordering; a NaN lower bound left unchanged would yield NaN.
    expect(clamp(0, NaN, 0)).toBe(0)
  })

  it('returns the lower bound when the bounds are inverted and the number is above both', () => {
    // The number must be compared against the upper bound; replacing that comparison with a constant would return 0 here.
    expect(clamp(10, 5, 0)).toBe(5)
  })

  it('[BUG: incorrect price clamping] treats NaN lower and upper bounds as zero', () => {
    expect(clamp(1, NaN, 5)).toBe(1)
    expect(clamp(1, -5, NaN)).toBe(0)
  })
})

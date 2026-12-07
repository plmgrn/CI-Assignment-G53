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

  it('[BUG: incorrect price clamping] treats NaN lower and upper bounds as zero', () => {
    expect(clamp(1, NaN, 5)).toBe(1)
    expect(clamp(1, -5, NaN)).toBe(0)
  })
})

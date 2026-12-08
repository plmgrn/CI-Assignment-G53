import { describe, expect, it, vi } from 'vitest'
import toNumber from '../../src/toNumber.js'

/**
 * Loads a fresh copy of `toNumber`. Its constants (NaN, trim and radix regexes)
 * are built at import time, so mutations to them are only visible when the
 * module is re-evaluated inside the test.
 *
 * @returns {Promise<Function>} A newly evaluated `toNumber`.
 */
async function loadToNumber() {
  vi.resetModules()
  const { default: freshToNumber } = await import('../../src/toNumber.js')
  return freshToNumber
}

describe('toNumber', () => {
  it.each([
    { label: 'converts 3.2 to 3.2', input: 3.2, expected: 3.2 },
    { label: 'converts "3.2" to 3.2', input: '3.2', expected: 3.2 },
    { label: 'converts true to 1', input: true, expected: 1 },
    { label: 'converts a boxed 3 to 3', input: new Number(3), expected: 3 },
    { label: 'converts binary 0b11 to 3', input: '0b11', expected: 3 },
    { label: 'converts octal 0o10 to 8', input: '0o10', expected: 8 },
  ])('$label', ({ input, expected }) => {
    expect(toNumber(input)).toBe(expected)
  })

  it('preserves negative zero', () => {
    expect(Object.is(toNumber(-0), -0)).toBe(true)
    expect(Object.is(toNumber(Object(-0)), -0)).toBe(true)
  })

  it('returns NaN for signed hexadecimal text', () => {
    expect(toNumber('-0x1')).toBeNaN()
  })

  it('converts an object returned by valueOf using its string representation', () => {
    expect(toNumber({ valueOf: () => ({ toString: () => '6' }) })).toBe(6)
  })

  it('converts a symbol to NaN', () => {
    expect(toNumber(Symbol('x'))).toBeNaN()
  })

  it('uses callable valueOf and falls back to string conversion otherwise', () => {
    expect(toNumber({ valueOf: () => 4 })).toBe(4)
    expect(toNumber({ valueOf: 4, toString: () => '5' })).toBe(5)
  })

  describe('fresh module evaluation', () => {
    it('returns NaN, not zero, for a symbol', async () => {
      const fresh = await loadToNumber()
      expect(fresh(Symbol('x'))).toBeNaN()
    })

    it.each(['-0x1f', '+0x1F', '-0xff'])('returns NaN, not zero, for signed hexadecimal %j', async (input) => {
      const fresh = await loadToNumber()
      // The bad-hex branch must return the NaN constant rather than a number.
      expect(fresh(input)).toBeNaN()
    })

    it.each([
      { input: '1 2', label: 'a space' },
      { input: '1\t2', label: 'a tab' },
      { input: '1\n2', label: 'a newline' },
      { input: '0b1 1', label: 'a space inside a binary literal' },
    ])('does not remove whitespace inside the text: $label', async ({ input }) => {
      const fresh = await loadToNumber()
      // Only leading and trailing whitespace is trimmed; inner whitespace stays and makes the text invalid.
      expect(fresh(input)).toBeNaN()
    })

    it.each([
      { input: '  \t\n 42', expected: 42 },
      { input: '42 \t\n  ', expected: 42 },
      { input: ' \t 0b101 \n', expected: 5 },
      { input: '\n 0o17\t ', expected: 15 },
      { input: '   ', expected: 0 },
    ])('trims leading and trailing whitespace from $input', async ({ input, expected }) => {
      const fresh = await loadToNumber()
      expect(fresh(input)).toBe(expected)
    })

    it.each([
      { input: '0b101', expected: 5 },
      { input: '0B101', expected: 5 },
      { input: '0b0', expected: 0 },
      { input: '0o17', expected: 15 },
      { input: '0O17', expected: 15 },
      { input: '0o777', expected: 511 },
    ])('parses the binary or octal literal $input', async ({ input, expected }) => {
      const fresh = await loadToNumber()
      expect(fresh(input)).toBe(expected)
    })

    it.each([
      // Digits outside the radix must make the whole text invalid, not be parsed partially.
      '0b12',
      '0b2',
      '0o8',
      '0o18',
      // A literal with no digits is invalid.
      '0b',
      '0o',
      // The radix prefix must start the text; leading junk must not be skipped.
      'x0b1',
      'x0o7',
      // Two characters before a "0o"/"0b" would be dropped by slice(2) if the prefix were not anchored, leaving a valid-looking literal.
      '000o7',
      '000b1',
      '10b1',
      '10o7',
      // The literal must end at the last digit; trailing junk must not be ignored.
      '0b1x',
      '0o7x',
      '0b102',
      '0o78',
    ])('returns NaN for the malformed binary or octal literal %j', async (input) => {
      const fresh = await loadToNumber()
      expect(fresh(input)).toBeNaN()
    })
  })

  describe('non-string inputs', () => {
    it.each([
      { label: 'null', input: null, expected: 0 },
      { label: 'false', input: false, expected: 0 },
      { label: 'true', input: true, expected: 1 },
      { label: 'Infinity', input: Infinity, expected: Infinity },
      { label: '-Infinity', input: -Infinity, expected: -Infinity },
      { label: 'an empty string', input: '', expected: 0 },
      { label: 'an object whose valueOf returns a numeric string', input: { valueOf: () => ' 0b11 ' }, expected: 3 },
    ])('converts $label to $expected', ({ input, expected }) => {
      expect(toNumber(input)).toBe(expected)
    })

    it('returns NaN for undefined and for an empty plain object', () => {
      expect(toNumber(undefined)).toBeNaN()
      expect(toNumber({})).toBeNaN()
    })
  })
})

import { describe, expect, it } from 'vitest'
import toNumber from '../../src/toNumber.js'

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
})

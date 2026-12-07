import { describe, expect, it } from 'vitest'
import upperFirst from '../../src/upperFirst.js'

describe('upperFirst', () => {
  it.each([
    { label: 'uppercases the first character of fred', input: 'fred', expected: 'Fred' },
    { label: 'keeps the first character of FRED uppercase', input: 'FRED', expected: 'FRED' },
    { label: 'retains the first astral character of 😀a', input: '😀a', expected: '😀a' },
  ])('$label', ({ input, expected }) => {
    expect(upperFirst(input)).toBe(expected)
  })
})

import { describe, expect, it } from 'vitest'
import add from '../../src/add.js'

describe('add', () => {
  it.each([
    { label: 'adds 6 and 4', left: 6, right: 4, expected: 10 },
    { label: 'adds -2 and 2', left: -2, right: 2, expected: 0 },
    { label: 'adds 0 and -0', left: 0, right: -0, expected: 0 },
    { label: 'adds 0.1 and 0.2', left: 0.1, right: 0.2, expected: 0.30000000000000004 },
  ])('$label', ({ left, right, expected }) => {
    expect(add(left, right)).toBe(expected)
  })

  it('uses zero when both operands are omitted and returns a lone operand unchanged', () => {
    expect(add()).toBe(0)
    expect(add(7)).toBe(7)
    expect(add(undefined, 4)).toBe(4)
    expect(add(7, undefined)).toBe(7)
  })
})

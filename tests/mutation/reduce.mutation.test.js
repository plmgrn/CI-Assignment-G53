import { describe, expect, it } from 'vitest'
import reduce from '../../src/reduce.js'

describe('reduce', () => {
  it.each([
    { label: 'reduces [1,2] using a supplied zero accumulator', collection: [1, 2], expected: 3 },
    { label: 'reduces {a:1,b:2} using a supplied zero accumulator', collection: { a: 1, b: 2 }, expected: 3 },
    { label: 'reduces {a:1} using a supplied zero accumulator', collection: { a: 1 }, expected: 1 },
  ])('$label', ({ collection, expected }) => {
    expect(reduce(collection, (sum, n) => sum + n, 0)).toBe(expected)
  })

  it('distinguishes an omitted accumulator from an explicitly supplied undefined', () => {
    expect(reduce([1, 2], (sum, n) => sum + n)).toBe(3)
    expect(reduce([1, 2], (sum, n) => sum + n, undefined)).toBeNaN()
  })
})

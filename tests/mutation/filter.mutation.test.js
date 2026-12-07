import { describe, expect, it } from 'vitest'
import filter from '../../src/filter.js'

describe('filter', () => {
  it('retains the match and rejects the other elements', () => {
    const input = [1, 2, 3]
    const result = filter(input, value => value === 2)
    expect(result).toEqual([2])
    expect(result).not.toBe(input)
    expect(input).toEqual([1, 2, 3])
  })

  it.each([
    { label: 'returns every match from [1]', input: [1], expected: [1] },
    { label: 'returns every match from [1,2]', input: [1, 2], expected: [1, 2] },
  ])('$label', ({ input, expected }) => {
    expect(filter(input, value => value > 0)).toEqual(expected)
  })

  it('retains only the first matching value', () => {
    expect(filter([1, 2], value => value === 1)).toEqual([1])
  })

  it('[BUG: no matching filter results] returns an empty array when filtering null', () => {
    expect(filter(null, () => true)).toEqual([])
  })
})

import { describe, expect, it } from 'vitest'
import filter from '../../src/filter.js'
import clamp from '../../src/clamp.js'
import slice from '../../src/slice.js'
import chunk from '../../src/chunk.js'

describe('mutation assertions for documented bugs', () => {
  it('[BUG: no matching filter results] returns every match from []', () => {
    const input = []
    const expected = []
    expect(filter(input, value => value > 0)).toEqual(expected)
  })

  it('[BUG: no matching filter results] returns an empty array when no values match', () => {
    expect(filter([1, 2], () => false)).toEqual([])
  })

  it('[BUG: incorrect price clamping] clamps 10 to the inclusive interval [-5, 5]', () => {
    const number = 10
    const lower = -5
    const upper = 5
    const expected = 5
    expect(clamp(number, lower, upper)).toBe(expected)
  })

  it('[BUG: slice end past array] does not pad the slice when end exceeds the array length', () => {
    expect(slice([1, 2, 3], 0, 9)).toEqual([1, 2, 3])
  })

  it.each([
    { label: '[BUG: missing pagination results] groups [1,2] in chunks of 1', input: [1, 2], size: 1, expected: [[1], [2]] },
    { label: '[BUG: extra pagination entries] groups [1,2] in chunks of 3', input: [1, 2], size: 3, expected: [[1, 2]] },
    { label: '[BUG: missing pagination results] [BUG: extra pagination entries] groups [1,2,3,4,5] in chunks of 2', input: [1, 2, 3, 4, 5], size: 2, expected: [[1, 2], [3, 4], [5]] },
    { label: '[BUG: missing pagination results] groups ["a","b","c","d"] in chunks of 2', input: ['a', 'b', 'c', 'd'], size: 2, expected: [['a', 'b'], ['c', 'd']] },
    { label: '[BUG: missing pagination results] [BUG: extra pagination entries] groups ["a","b","c"] in chunks of 2', input: ['a', 'b', 'c'], size: 2, expected: [['a', 'b'], ['c']] },
    { label: '[BUG: extra pagination entries] groups ["a"] in chunks of 2', input: ['a'], size: 2, expected: [['a']] },
  ])('$label', ({ input, size, expected }) => {
    expect(chunk(input, size)).toEqual(expected)
  })
})

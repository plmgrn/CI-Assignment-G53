import { describe, expect, it } from 'vitest'
import slice from '../../src/slice.js'

describe('slice', () => {
  it.each([
    { label: 'slices [1,2,3] with default indexes', input: [1, 2, 3], start: undefined, end: undefined, expected: [1, 2, 3] },
    { label: 'slices [1,2,3] with default start and end 2', input: [1, 2, 3], start: undefined, end: 2, expected: [1, 2] },
    { label: 'slices [1,2,3] with start 1 and default end', input: [1, 2, 3], start: 1, end: undefined, expected: [2, 3] },
    { label: 'slices [1,2,3] from 0 to 3', input: [1, 2, 3], start: 0, end: 3, expected: [1, 2, 3] },
    { label: 'slices [1,2,3] from 1 to 3', input: [1, 2, 3], start: 1, end: 3, expected: [2, 3] },
    { label: 'slices [0,1,2,3,4] from -2', input: [0, 1, 2, 3, 4], start: -2, end: undefined, expected: [3, 4] },
    { label: 'slices [0,1,2,3,4] from -6', input: [0, 1, 2, 3, 4], start: -6, end: undefined, expected: [0, 1, 2, 3, 4] },
    { label: 'slices [0,1,2,3,4] from 1 to -1', input: [0, 1, 2, 3, 4], start: 1, end: -1, expected: [1, 2, 3] },
    { label: 'slices [1,2,3] from -1', input: [1, 2, 3], start: -1, end: undefined, expected: [3] },
    { label: 'slices [1,2,3] from 1 to -1', input: [1, 2, 3], start: 1, end: -1, expected: [2] },
    { label: 'slices [1,2,3] with reversed indexes', input: [1, 2, 3], start: 2, end: 1, expected: [] },
  ])('$label', ({ input, start, end, expected }) => {
    expect(slice(input, start, end)).toEqual(expected)
  })

  it('returns an empty array when slicing null', () => {
    expect(slice(null)).toEqual([])
  })
})

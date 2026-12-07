import { describe, expect, it } from 'vitest'
import chunk from '../../src/chunk.js'

describe('chunk', () => {
  it.each([
    { label: 'groups [1,2] in chunks of 2', input: [1, 2], size: 2, expected: [[1, 2]] },
  ])('$label', ({ input, size, expected }) => {
    expect(chunk(input, size)).toEqual(expected)
  })

  it('returns no groups for zero chunk size', () => {
    expect(chunk([1, 2], 0)).toEqual([])
  })
})

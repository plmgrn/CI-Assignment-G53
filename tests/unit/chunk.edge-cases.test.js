import { describe, expect, it } from 'vitest'
import chunk from '../../src/chunk.js'

describe('chunk edge cases', () => {
  it('[BUG: missing pagination results] uses the integer part of a fractional size', () => {
    expect(chunk([1, 2, 3, 4, 5], 2.5)).toEqual([[1, 2], [3, 4], [5]])
  })

  it('[BUG: missing pagination results] returns dense chunks for sparse input arrays', () => {
    const sparse = [, 2, , 4]
    const result = chunk(sparse, 2)

    expect(result).toStrictEqual([[undefined, 2], [undefined, 4]])
    expect(0 in result[0]).toBe(true)
    expect(0 in result[1]).toBe(true)
  })

  it('[BUG: missing pagination results] preserves references to object elements', () => {
    const first = { id: 1 }
    const second = { id: 2 }
    const result = chunk([first, second], 1)

    expect(result[0][0]).toBe(first)
    expect(result[1][0]).toBe(second)
  })

  it('[BUG: missing pagination results] keeps Unicode strings intact as array elements', () => {
    expect(chunk(['🍎', '東京', 'e\u0301'], 2)).toEqual([['🍎', '東京'], ['e\u0301']])
  })
})

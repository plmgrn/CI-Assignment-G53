import { describe, expect, it } from 'vitest'
import chunk from '../../src/chunk.js'
import { hostileInputs } from '../helpers/hostile-inputs.js'
import { checkChunkHostileInvariants } from '../helpers/hostile-invariants.js'
import { exerciseGap } from '../helpers/gap-fill.js'

describe('chunk gap-fill coverage', () => {
  it('[BUG: missing pagination results] preserves all search results across page-sized groups', () => exerciseGap('preserves all search results across page-sized groups'))
  it('checks adversarial arrays, sizes, and call ordering', () => exerciseGap('checks adversarial arrays, sizes, and call ordering'))
  it('[BUG: missing pagination results] composes real chunk and slice for one search page', () => exerciseGap('composes real chunk and slice for one search page'))
  it('checks chunk array parameter independently', () => exerciseGap('checks chunk array parameter independently'))
  it('checks chunk size parameter independently', () => exerciseGap('checks chunk size parameter independently'))
})

describe('chunk hostile-input invariants', () => {
  it('[BUG: missing pagination results] keeps hostile input elements in valid, bounded groups', () => {
    checkChunkHostileInvariants(chunk, hostileInputs())
  }, 10_000)
})

describe('chunk', () => {
  describe('normal behavior', () => {
    it('[BUG: missing pagination results] splits the example array into equal chunks', () => {
      expect(chunk(['a', 'b', 'c', 'd'], 2)).toEqual([['a', 'b'], ['c', 'd']])
    })

    it('[BUG: missing pagination results] puts the remaining elements in the final chunk', () => {
      expect(chunk(['a', 'b', 'c', 'd'], 3)).toEqual([['a', 'b', 'c'], ['d']])
    })

    it('[BUG: missing pagination results] defaults the omitted size to 1', () => {
      expect(chunk(['a', 'b', 'c'])).toEqual([['a'], ['b'], ['c']])
    })

    it('[BUG: missing pagination results] uses the default size when size is explicitly undefined', () => {
      expect(chunk(['a', 'b'], undefined)).toEqual([['a'], ['b']])
    })

    it('[BUG: missing pagination results] preserves order, duplicates, and nested element values', () => {
      const nested = { value: ['x'] }
      const input = [nested, 2, nested, ['y']]

      expect(chunk(input, 2)).toEqual([[nested, 2], [nested, ['y']]])
    })
  })

  describe('boundary behavior', () => {
    it('returns no chunks for an empty array', () => {
      expect(chunk([], 2)).toEqual([])
    })

    it.each([
      { input: [1, 2, 3], size: 4, expected: [[1, 2, 3]] },
      { input: [1], size: 2, expected: [[1]] },
    ])('[BUG: extra pagination entries] keeps all elements for size $size and input $input', ({ input, size, expected }) => {
      expect(chunk(input, size)).toEqual(expected)
    })

    it.each([
      { input: [1, 2, 3], size: 3, expected: [[1, 2, 3]] },
      { input: [1], size: 1, expected: [[1]] },
    ])('keeps all elements for valid size $size and input $input', ({ input, size, expected }) => {
      expect(chunk(input, size)).toEqual(expected)
    })

    it('[BUG: oversized chunks] keeps the whole input in one chunk when the numeric size is very large', () => {
      expect(chunk([1, 2], 2 ** 32)).toEqual([[1, 2]])
    })
  })

  describe('mutation and repeatability', () => {
    it('leaves the input array unchanged', () => {
      const input = [1, 2, 3, 4]
      const original = input.slice()

      chunk(input, 2)

      expect(input).toEqual(original)
    })

    it('returns independent chunk arrays without changing the input when a result is changed', () => {
      const input = [1, 2, 3, 4]
      const result = chunk(input, 2)

      expect(result).not.toBe(input)
      expect(result[0]).not.toBe(input)
      expect(result[0]).not.toBe(result[1])
      result[0][0] = 99
      expect(input).toEqual([1, 2, 3, 4])
    })

    it('does not share chunk arrays between calls', () => {
      const input = [1, 2]
      const firstResult = chunk(input, 2)
      firstResult[0][0] = 99

      expect(chunk(input, 2)).toEqual([[1, 2]])
    })

    it('[BUG: missing pagination results] returns the same partition on repeated calls', () => {
      const input = ['a', 'b', 'c', 'd', 'e']
      const expected = [['a', 'b'], ['c', 'd'], ['e']]
      const firstResult = chunk(input, 2)

      expect(firstResult).toEqual(expected)
      expect(chunk(input, 2)).toEqual(expected)
    })
  })
})

describe('restored BASE cases', () => {
  it('[BUG: missing pagination results] chunk(["a","b","c","d"], 2) is [["a","b"],["c","d"]]', () => {
    expect(chunk(['a', 'b', 'c', 'd'], 2)).toEqual([['a', 'b'], ['c', 'd']])
  })

  it('[BUG: missing pagination results] chunk(["a","b","c","d"], 3) is [["a","b","c"],["d"]]', () => {
    expect(chunk(['a', 'b', 'c', 'd'], 3)).toEqual([['a', 'b', 'c'], ['d']])
  })

  it('[BUG: missing pagination results] size defaults to 1', () => {
    expect(chunk(['a', 'b', 'c'])).toEqual([['a'], ['b'], ['c']])
  })

  it('does not mutate the input array', () => {
    const input = ['a', 'b', 'c']
    const original = input.slice()

    chunk(input, 2)

    expect(input).toEqual(original)
  })

  it('returns [] for null / undefined / empty array', () => {
    expect(chunk(null, 2)).toEqual([])
    expect(chunk(undefined, 2)).toEqual([])
    expect(chunk([], 2)).toEqual([])
  })

  it('[BUG: missing pagination results] exact multiple of size', () => {
    expect(chunk([1, 2, 3, 4], 2)).toEqual([[1, 2], [3, 4]])
  })

  it('[BUG: missing pagination results] remainder in the last chunk', () => {
    expect(chunk([1, 2, 3, 4, 5], 2)).toEqual([[1, 2], [3, 4], [5]])
  })

  it('[BUG: missing pagination results] size 1 gives one chunk per element', () => {
    expect(chunk([1, 2, 3], 1)).toEqual([[1], [2], [3]])
  })

  it('[BUG: missing pagination results] works with arrays of objects (keeps references)', () => {
    const first = { id: 1 }
    const second = { id: 2 }
    const result = chunk([first, second], 1)

    expect(result).toEqual([[first], [second]])
    expect(result[0][0]).toBe(first)
    expect(result[1][0]).toBe(second)
  })

  it('size 0 gives []', () => {
    expect(chunk([1, 2, 3], 0)).toEqual([])
  })

  it('negative size gives []', () => {
    expect(chunk([1, 2, 3], -2)).toEqual([])
  })

  it('[BUG: missing pagination results] NaN / string / undefined size', () => {
    expect(chunk([1, 2, 3], NaN)).toEqual([])
    expect(chunk([1, 2, 3], '2')).toEqual([[1, 2], [3]])
    expect(chunk([1, 2, 3], undefined)).toEqual([[1], [2], [3]])
  })

  it('[BUG: missing pagination results] non-array input', () => {
    expect(chunk(42, 2)).toEqual([])
    expect(chunk({ length: 0 }, 2)).toEqual([])
    expect(chunk('abc', 2)).toEqual([['a', 'b'], ['c']])
  })

  it('[BUG: extra pagination entries] all sizes >= length give a single chunk', () => {
    expect(chunk([1, 2, 3], 3)).toEqual([[1, 2, 3]])
    expect(chunk([1, 2, 3], 4)).toEqual([[1, 2, 3]])
  })

  it('all non-positive sizes give []', () => {
    expect(chunk([1, 2, 3], 0)).toEqual([])
    expect(chunk([1, 2, 3], -1)).toEqual([])
    expect(chunk([1, 2, 3], -10)).toEqual([])
  })

  it('[BUG: missing pagination results] non-integer sizes (2.5) are truncated', () => {
    expect(chunk([1, 2, 3, 4, 5], 2.5)).toEqual([[1, 2], [3, 4], [5]])
  })

  it('size = length gives one chunk', () => {
    expect(chunk([1, 2, 3], 3)).toEqual([[1, 2, 3]])
  })

  it('[BUG: missing pagination results] size = length - 1 gives two chunks, the second with one element', () => {
    expect(chunk([1, 2, 3], 2)).toEqual([[1, 2], [3]])
  })

  it('[BUG: extra pagination entries] size = length + 1 gives one chunk', () => {
    expect(chunk([1, 2, 3], 4)).toEqual([[1, 2, 3]])
  })

  it('[BUG: extra pagination entries] one element array', () => {
    expect(chunk([1], 1)).toEqual([[1]])
    expect(chunk([1], 2)).toEqual([[1]])
  })

  it('empty array', () => {
    expect(chunk([], 1)).toEqual([])
  })

  it('branch: length == null or size < 1 returns []', () => {
    expect(chunk(null, 2)).toEqual([])
    expect(chunk([], 2)).toEqual([])
    expect(chunk([1, 2], 0)).toEqual([])
  })

  it('[BUG: missing pagination results] branch: loop with remainder vs without', () => {
    expect(chunk([1, 2, 3, 4], 2)).toEqual([[1, 2], [3, 4]])
    expect(chunk([1, 2, 3, 4, 5], 2)).toEqual([[1, 2], [3, 4], [5]])
  })

  it('[BUG: missing pagination results] result array pre-sized with ceil(length / size) is filled correctly', () => {
    expect(chunk([1, 2, 3, 4, 5], 2)).toEqual([[1, 2], [3, 4], [5]])
  })

  it('[BUG: missing pagination results] slice and toInteger dependencies real or stubbed, document the choice', () => {
    expect(chunk([1, 2, 3, 4], '2')).toEqual([[1, 2], [3, 4]])
    expect(chunk([1, 2, 3], 1.9)).toEqual([[1], [2], [3]])
  })

  it('[BUG: missing pagination results] assert exact nested arrays with toEqual', () => {
    expect(chunk([1, 2, 3, 4, 5], 2)).toEqual([[1, 2], [3, 4], [5]])
  })

  it('assert chunk count equals ceil(length / size), see formula below', () => {
    const input = [1, 2, 3, 4, 5]
    const size = 2

    expect(chunk(input, size)).toHaveLength(Math.ceil(input.length / size))
  })

  it('[BUG: missing pagination results] assert no element is lost or duplicated: flattened result equals input', () => {
    const input = [1, 2, 3, 4, 5]

    expect(chunk(input, 2).flat()).toEqual(input)
  })

  it('[BUG: missing pagination results] assert last chunk length equals length % size (or size when it divides evenly)', () => {
    expect(chunk([1, 2, 3, 4, 5], 2).at(-1)).toHaveLength(1)
    expect(chunk([1, 2, 3, 4], 2).at(-1)).toHaveLength(2)
  })

  it('[BUG: missing pagination results] 45 results with page size 20 give chunks of 20, 20 and 5', () => {
    const result = chunk(Array.from({ length: 45 }, (_, index) => index + 1), 20)

    expect(result.map((group) => group.length)).toEqual([20, 20, 5])
  })

  it('0 results give [] so the UI can show the empty message', () => {
    expect(chunk([], 20)).toEqual([])
  })

  it('[BUG: missing pagination results] chunk: flattening the result gives the original array', () => {
    const inputs = [[], [1], [1, 2, 3], [1, 2, 3, 4, 5]]

    for (const input of inputs) {
      for (let size = 1; size <= 5; size++) {
        expect(chunk(input, size).flat()).toEqual(input)
      }
    }
  })
})

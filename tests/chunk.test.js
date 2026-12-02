import { describe, expect, it } from 'vitest'
import chunk from '../src/chunk.js'

describe('chunk', () => {
  describe('documentation', () => {
    it('chunk(["a","b","c","d"], 2) is [["a","b"],["c","d"]]', () => {
      expect(chunk(['a', 'b', 'c', 'd'], 2)).toEqual([['a', 'b'], ['c', 'd']])
    })
    it('chunk(["a","b","c","d"], 3) is [["a","b","c"],["d"]]', () => {
      expect(chunk(['a', 'b', 'c', 'd'], 3)).toEqual([['a', 'b', 'c'], ['d']])
    })
    it('size defaults to 1', () => {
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
  })

  describe('positive', () => {
    it('exact multiple of size', () => {
      expect(chunk([1, 2, 3, 4], 2)).toEqual([[1, 2], [3, 4]])
    })
    it('remainder in the last chunk', () => {
      expect(chunk([1, 2, 3, 4, 5], 2)).toEqual([[1, 2], [3, 4], [5]])
    })
    it('size 1 gives one chunk per element', () => {
      expect(chunk([1, 2, 3], 1)).toEqual([[1], [2], [3]])
    })
    it('works with arrays of objects (keeps references)', () => {
      const first = { id: 1 }
      const second = { id: 2 }
      const result = chunk([first, second], 1)

      expect(result).toEqual([[first], [second]])
      expect(result[0][0]).toBe(first)
      expect(result[1][0]).toBe(second)
    })
  })

  describe('negative', () => {
    //undefined behavior
    it('size 0 gives []', () => {
      expect(chunk([1, 2, 3], 0)).toEqual([])
    })
    //undefined behavior
    it('negative size gives []', () => {
      expect(chunk([1, 2, 3], -2)).toEqual([])
    })
    //undefined behavior
    it('NaN / string / undefined size', () => {
      expect(chunk([1, 2, 3], NaN)).toEqual([])
      expect(chunk([1, 2, 3], '2')).toEqual([[1, 2], [3]])
      expect(chunk([1, 2, 3], undefined)).toEqual([[1], [2], [3]])
    })
    //undefined behavior
    it('non-array input', () => {
      expect(chunk(42, 2)).toEqual([])
      expect(chunk({ length: 0 }, 2)).toEqual([])
      expect(chunk('abc', 2)).toEqual([['a', 'b'], ['c']])
    })
  })

  describe('equivalence classes', () => {
    it('all sizes >= length give a single chunk', () => {
      expect(chunk([1, 2, 3], 3)).toEqual([[1, 2, 3]])
      expect(chunk([1, 2, 3], 4)).toEqual([[1, 2, 3]])
    })
    it('all non-positive sizes give []', () => {
      expect(chunk([1, 2, 3], 0)).toEqual([])
      expect(chunk([1, 2, 3], -1)).toEqual([])
      expect(chunk([1, 2, 3], -10)).toEqual([])
    })
    it('non-integer sizes (2.5) are truncated', () => {
      expect(chunk([1, 2, 3, 4, 5], 2.5)).toEqual([[1, 2], [3, 4], [5]])
    })
  })

  describe('boundary values', () => {
    it('size = length gives one chunk', () => {
      expect(chunk([1, 2, 3], 3)).toEqual([[1, 2, 3]])
    })
    it('size = length - 1 gives two chunks, the second with one element', () => {
      expect(chunk([1, 2, 3], 2)).toEqual([[1, 2], [3]])
    })
    it('size = length + 1 gives one chunk', () => {
      expect(chunk([1, 2, 3], 4)).toEqual([[1, 2, 3]])
    })
    it('one element array', () => {
      expect(chunk([1], 1)).toEqual([[1]])
      expect(chunk([1], 2)).toEqual([[1]])
    })
    it('empty array', () => {
      expect(chunk([], 1)).toEqual([])
    })
  })

  describe('white box', () => {
    it('branch: length == null or size < 1 returns []', () => {
      expect(chunk(null, 2)).toEqual([])
      expect(chunk([], 2)).toEqual([])
      expect(chunk([1, 2], 0)).toEqual([])
    })
    it('branch: loop with remainder vs without', () => {
      expect(chunk([1, 2, 3, 4], 2)).toEqual([[1, 2], [3, 4]])
      expect(chunk([1, 2, 3, 4, 5], 2)).toEqual([[1, 2], [3, 4], [5]])
    })
    it('result array pre-sized with ceil(length / size) is filled correctly', () => {
      expect(chunk([1, 2, 3, 4, 5], 2)).toEqual([[1, 2], [3, 4], [5]])
    })
  })

  describe('isolation', () => {
    // Uses the real slice and toInteger dependencies; no stubs are needed.
    it('slice and toInteger dependencies real or stubbed, document the choice', () => {
      expect(chunk([1, 2, 3, 4], '2')).toEqual([[1, 2], [3, 4]])
      expect(chunk([1, 2, 3], 1.9)).toEqual([[1], [2], [3]])
    })
  })

  describe('mutation guards', () => {
    it('assert exact nested arrays with toEqual', () => {
      expect(chunk([1, 2, 3, 4, 5], 2)).toEqual([[1, 2], [3, 4], [5]])
    })
    it('assert chunk count equals ceil(length / size), see formula below', () => {
      const input = [1, 2, 3, 4, 5]
      const size = 2

      expect(chunk(input, size)).toHaveLength(Math.ceil(input.length / size))
    })
    // chunk count = ceil(length / size)
    it('assert no element is lost or duplicated: flattened result equals input', () => {
      const input = [1, 2, 3, 4, 5]

      expect(chunk(input, 2).flat()).toEqual(input)
    })
    it('assert last chunk length equals length % size (or size when it divides evenly)', () => {
      expect(chunk([1, 2, 3, 4, 5], 2).at(-1)).toHaveLength(1)
      expect(chunk([1, 2, 3, 4], 2).at(-1)).toHaveLength(2)
    })
  })

  describe('shop scenario 2.1.1', () => {
    it('45 results with page size 20 give chunks of 20, 20 and 5', () => {
      const result = chunk(Array.from({ length: 45 }, (_, index) => index + 1), 20)

      expect(result.map((group) => group.length)).toEqual([20, 20, 5])
    })
    it('0 results give [] so the UI can show the empty message', () => {
      expect(chunk([], 20)).toEqual([])
    })
  })
})

describe('property based', () => {
  it('chunk: flattening the result gives the original array', () => {
    const inputs = [[], [1], [1, 2, 3], [1, 2, 3, 4, 5]]

    for (const input of inputs) {
      for (let size = 1; size <= 5; size++) {
        expect(chunk(input, size).flat()).toEqual(input)
      }
    }
  })
})

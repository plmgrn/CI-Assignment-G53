import { beforeEach, describe, expect, it, vi } from 'vitest'

const mocks = vi.hoisted(() => ({
  slice: vi.fn(),
  toInteger: vi.fn(),
}))

vi.mock('../../src/slice.js', () => ({ default: mocks.slice }))
vi.mock('../../src/toInteger.js', () => ({ default: mocks.toInteger }))

import chunk from '../../src/chunk.js'

describe('chunk direct-dependency isolation', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mocks.toInteger.mockReturnValue(2)
    mocks.slice.mockImplementation((array, start, end) => array.slice(start, end))
  })

  it('isolates toInteger and slice arguments, return values, and errors', () => {
    const values = [1, 2, 3]
    chunk(values, 2)
    expect(mocks.toInteger).toHaveBeenCalledTimes(1)
    expect(mocks.toInteger).toHaveBeenCalledWith(2)
    expect(mocks.slice.mock.calls).toEqual([[values, 0, 2], [values, 2, 4]])
    for (const result of [undefined, null, NaN, 'wrong-type']) {
      mocks.toInteger.mockReturnValueOnce(result)
      try {
        chunk(values, 2)
      } catch {
        // Invalid sizes can fail during allocation.
      }
      expect(mocks.toInteger).toHaveBeenLastCalledWith(2)
    }
    const integerError = new Error('toInteger')
    mocks.toInteger.mockImplementationOnce(() => { throw integerError })
    expect(() => chunk(values, 2)).toThrow(integerError)
    const sliceError = new Error('slice')
    mocks.toInteger.mockReturnValue(1)
    mocks.slice.mockImplementationOnce(() => { throw sliceError })
    expect(() => chunk(values, 1)).toThrow(sliceError)
  })

  it('covers chunk toInteger arguments, results, and errors', () => {
    const values = [1, 2]
    mocks.toInteger.mockReturnValue(1)
    chunk(values, 2)
    expect(mocks.toInteger).toHaveBeenCalledTimes(1)
    expect(mocks.toInteger).toHaveBeenCalledWith(2)
    for (const result of [undefined, null, NaN, 'wrong-type']) {
      mocks.toInteger.mockReturnValueOnce(result)
      try {
        chunk(values, 2)
      } catch {
        // Invalid sizes can fail during allocation.
      }
      expect(mocks.toInteger).toHaveBeenLastCalledWith(2)
    }
    const error = new Error('toInteger')
    mocks.toInteger.mockImplementationOnce(() => { throw error })
    expect(() => chunk(values, 2)).toThrow(error)
  })

  it('isolates slice ranges, results, and errors', () => {
    const values = [1, 2, 3, 4]
    mocks.toInteger.mockReturnValue(2)
    const first = { first: true }
    const second = { second: true }
    mocks.slice.mockReturnValueOnce(first).mockReturnValueOnce(second)
    chunk(values, 2)
    expect(mocks.slice.mock.calls).toEqual([[values, 0, 2], [values, 2, 4]])
    mocks.toInteger.mockReturnValue(1)
    for (const result of [undefined, null, NaN, 'wrong-type']) {
      mocks.slice.mockReturnValueOnce(result)
      chunk([1], 1)
      expect(mocks.slice).toHaveBeenLastCalledWith([1], 0, 1)
    }
    const error = new Error('slice')
    mocks.slice.mockImplementationOnce(() => { throw error })
    expect(() => chunk([1], 1)).toThrow(error)
  })
})

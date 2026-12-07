import { beforeEach, describe, expect, it, vi } from 'vitest'

const mocks = vi.hoisted(() => ({
  arrayReduce: vi.fn(),
  baseEach: vi.fn(),
  baseReduce: vi.fn(),
}))

vi.mock('../../src/.internal/arrayReduce.js', () => ({ default: mocks.arrayReduce }))
vi.mock('../../src/.internal/baseEach.js', () => ({ default: mocks.baseEach }))
vi.mock('../../src/.internal/baseReduce.js', () => ({ default: mocks.baseReduce }))

import reduce from '../../src/reduce.js'

describe('reduce direct-dependency isolation', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('isolates arrayReduce argument forwarding and return handling', () => {
    const values = [2, 4]
    const iteratee = vi.fn()
    const sentinel = { result: true }
    mocks.arrayReduce.mockReturnValue(sentinel)
    expect(reduce(values, iteratee, 9)).toBe(sentinel)
    expect(mocks.arrayReduce).toHaveBeenCalledExactlyOnceWith(values, iteratee, 9, false, mocks.baseEach)
    for (const result of [undefined, null, NaN, 'wrong-type']) {
      mocks.arrayReduce.mockReturnValueOnce(result)
      expect(reduce(values, iteratee, 9)).toBe(result)
    }
    const error = new Error('arrayReduce')
    mocks.arrayReduce.mockImplementationOnce(() => { throw error })
    expect(() => reduce(values, iteratee, 9)).toThrow(error)
  })

  it('covers arrayReduce omitted-accumulator and dependency return/error cases', () => {
    mocks.arrayReduce.mockReturnValue('sentinel')
    const iteratee = () => {}
    expect(reduce([1], iteratee)).toBe('sentinel')
    expect(mocks.arrayReduce).toHaveBeenLastCalledWith([1], iteratee, undefined, true, mocks.baseEach)
    expect(reduce([1], iteratee, undefined)).toBe('sentinel')
    expect(mocks.arrayReduce).toHaveBeenLastCalledWith([1], iteratee, undefined, false, mocks.baseEach)
    mocks.arrayReduce.mockReturnValueOnce(undefined)
    expect(reduce([1], iteratee, 0)).toBeUndefined()
    const error = new Error('arrayReduce')
    mocks.arrayReduce.mockImplementationOnce(() => { throw error })
    expect(() => reduce([1], iteratee, 0)).toThrow(error)
  })

  it('isolates baseReduce branch selection and return/error handling', () => {
    const object = { a: 2 }
    const iteratee = vi.fn()
    const sentinel = { result: true }
    mocks.baseReduce.mockReturnValue(sentinel)
    expect(reduce(object, iteratee, undefined)).toBe(sentinel)
    expect(mocks.baseReduce).toHaveBeenCalledExactlyOnceWith(object, iteratee, undefined, false, mocks.baseEach)
    for (const result of [undefined, null, NaN, 'wrong-type']) {
      mocks.baseReduce.mockReturnValueOnce(result)
      expect(reduce(object, iteratee, undefined)).toBe(result)
    }
    const error = new Error('baseReduce')
    mocks.baseReduce.mockImplementationOnce(() => { throw error })
    expect(() => reduce(object, iteratee, undefined)).toThrow(error)
  })

  it('covers baseReduce traversal dependency and return/error cases', () => {
    const iteratee = () => {}
    mocks.baseReduce.mockReturnValue('sentinel')
    expect(reduce({ a: 1 }, iteratee)).toBe('sentinel')
    expect(mocks.baseReduce).toHaveBeenCalledExactlyOnceWith({ a: 1 }, iteratee, undefined, true, mocks.baseEach)
    mocks.baseReduce.mockReturnValueOnce(undefined)
    expect(reduce({ a: 1 }, iteratee, 0)).toBeUndefined()
    const error = new Error('baseReduce')
    mocks.baseReduce.mockImplementationOnce(() => { throw error })
    expect(() => reduce({ a: 1 }, iteratee, 0)).toThrow(error)
  })

  it('isolates forwarding of the baseEach dependency', () => {
    const sentinel = { traversed: true }
    mocks.arrayReduce.mockImplementation((_collection, _iteratee, _accumulator, _init, each) => each('array'))
    mocks.baseEach.mockReturnValue(sentinel)
    expect(reduce([1], () => {})).toBe(sentinel)
    expect(mocks.baseEach).toHaveBeenCalledExactlyOnceWith('array')
    mocks.arrayReduce.mockImplementation((_collection, _iteratee, _accumulator, _init, each) => each('object'))
    mocks.baseReduce.mockImplementation((_collection, _iteratee, _accumulator, _init, each) => each('object'))
    expect(reduce({ a: 1 }, () => {})).toBe(sentinel)
    expect(mocks.baseEach).toHaveBeenCalledTimes(2)
    for (const result of [undefined, null, NaN, 'wrong-type']) {
      mocks.baseEach.mockReturnValueOnce(result)
      expect(reduce({ a: 1 }, () => {})).toBe(result)
    }
    const error = new Error('baseEach')
    mocks.baseEach.mockImplementationOnce(() => { throw error })
    expect(() => reduce({ a: 1 }, () => {})).toThrow(error)
  })
})

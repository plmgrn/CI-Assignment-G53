import { beforeEach, describe, expect, it, vi } from 'vitest'

const mocks = vi.hoisted(() => ({
  getTag: vi.fn(),
  isArguments: vi.fn(),
  isArrayLike: vi.fn(),
  isBuffer: vi.fn(),
  isPrototype: vi.fn(),
  isTypedArray: vi.fn(),
}))

vi.mock('../../src/.internal/getTag.js', () => ({ default: mocks.getTag }))
vi.mock('../../src/isArguments.js', () => ({ default: mocks.isArguments }))
vi.mock('../../src/isArrayLike.js', () => ({ default: mocks.isArrayLike }))
vi.mock('../../src/isBuffer.js', () => ({ default: mocks.isBuffer }))
vi.mock('../../src/.internal/isPrototype.js', () => ({ default: mocks.isPrototype }))
vi.mock('../../src/isTypedArray.js', () => ({ default: mocks.isTypedArray }))

import isEmpty from '../../src/isEmpty.js'

describe('isEmpty direct-dependency isolation', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mocks.getTag.mockReturnValue('[object Object]')
    mocks.isArguments.mockReturnValue(false)
    mocks.isArrayLike.mockReturnValue(false)
    mocks.isBuffer.mockReturnValue(false)
    mocks.isPrototype.mockReturnValue(false)
    mocks.isTypedArray.mockReturnValue(false)
  })

  it('isolates getTag branch selection and error handling', () => {
    const map = new Map([['key', 'value']])
    mocks.getTag.mockReturnValue('[object Map]')
    expect(isEmpty(map)).toBe(false)
    expect(mocks.getTag).toHaveBeenCalledTimes(1)
    expect(mocks.getTag).toHaveBeenCalledWith(map)
    mocks.getTag.mockReturnValue('[object Set]')
    expect(isEmpty(new Set([1]))).toBe(false)
    for (const tag of [undefined, null, NaN, '[object Wrong]', 'wrong-type']) {
      mocks.getTag.mockReturnValue(tag)
      expect(typeof isEmpty({})).toBe('boolean')
    }
    const error = new Error('getTag')
    mocks.getTag.mockImplementationOnce(() => { throw error })
    expect(() => isEmpty({})).toThrow(error)
  })

  it('isolates isArrayLike call, branch result, and exception', () => {
    const value = { length: 1 }
    for (const result of [true, false, undefined, null, NaN, 'wrong-type']) {
      mocks.isArrayLike.mockReturnValue(result)
      expect(typeof isEmpty(value)).toBe('boolean')
      expect(mocks.isArrayLike).toHaveBeenLastCalledWith(value)
    }
    expect(mocks.isArrayLike).toHaveBeenCalledTimes(6)
    const error = new Error('isArrayLike')
    mocks.isArrayLike.mockImplementationOnce(() => { throw error })
    expect(() => isEmpty(value)).toThrow(error)
  })

  it('covers isArguments call, branch result, and exception', () => {
    const value = { length: 1 }
    mocks.isArrayLike.mockReturnValue(true)
    for (const result of [true, false, undefined, null, NaN, 'wrong-type']) {
      mocks.isArguments.mockReturnValue(result)
      expect(typeof isEmpty(value)).toBe('boolean')
      expect(mocks.isArguments).toHaveBeenLastCalledWith(value)
    }
    expect(mocks.isArguments).toHaveBeenCalledTimes(6)
    const error = new Error('isArguments')
    mocks.isArguments.mockImplementationOnce(() => { throw error })
    expect(() => isEmpty(value)).toThrow(error)
  })

  it('covers isBuffer call, branch result, and exception', () => {
    const value = { length: 1 }
    mocks.isArrayLike.mockReturnValue(true)
    for (const result of [true, false, undefined, null, NaN, 'wrong-type']) {
      mocks.isBuffer.mockReturnValue(result)
      expect(typeof isEmpty(value)).toBe('boolean')
      expect(mocks.isBuffer).toHaveBeenLastCalledWith(value)
    }
    expect(mocks.isBuffer).toHaveBeenCalledTimes(6)
    const error = new Error('isBuffer')
    mocks.isBuffer.mockImplementationOnce(() => { throw error })
    expect(() => isEmpty(value)).toThrow(error)
  })

  it('covers isPrototype call, branch result, and exception', () => {
    const value = { own: 1 }
    for (const result of [true, false, undefined, null, NaN, 'wrong-type']) {
      mocks.isPrototype.mockReturnValue(result)
      expect(typeof isEmpty(value)).toBe('boolean')
      expect(mocks.isPrototype).toHaveBeenLastCalledWith(value)
    }
    expect(mocks.isPrototype).toHaveBeenCalledTimes(6)
    const error = new Error('isPrototype')
    mocks.isPrototype.mockImplementationOnce(() => { throw error })
    expect(() => isEmpty(value)).toThrow(error)
  })

  it('covers isTypedArray call, branch result, and exception', () => {
    const value = { length: 1 }
    mocks.isArrayLike.mockReturnValue(true)
    for (const result of [true, false, undefined, null, NaN, 'wrong-type']) {
      mocks.isTypedArray.mockReturnValue(result)
      expect(typeof isEmpty(value)).toBe('boolean')
      expect(mocks.isTypedArray).toHaveBeenLastCalledWith(value)
    }
    expect(mocks.isTypedArray).toHaveBeenCalledTimes(6)
    const error = new Error('isTypedArray')
    mocks.isTypedArray.mockImplementationOnce(() => { throw error })
    expect(() => isEmpty(value)).toThrow(error)
  })
})

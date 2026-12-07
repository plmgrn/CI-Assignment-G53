import { beforeEach, describe, expect, it, vi } from 'vitest'

const mocks = vi.hoisted(() => ({
  isObject: vi.fn(),
  isSymbol: vi.fn(),
}))

vi.mock('../../src/isObject.js', () => ({ default: mocks.isObject }))
vi.mock('../../src/isSymbol.js', () => ({ default: mocks.isSymbol }))

import toNumber from '../../src/toNumber.js'

describe('toNumber direct-dependency isolation', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mocks.isSymbol.mockReturnValue(false)
    mocks.isObject.mockReturnValue(false)
  })

  it('isolates isSymbol classification and error propagation', () => {
    const value = '7'
    for (const result of [false, undefined, null, NaN]) {
      mocks.isSymbol.mockReturnValue(result)
      expect(toNumber(value)).toBe(7)
      expect(mocks.isSymbol).toHaveBeenLastCalledWith(value)
    }
    for (const result of [true, 'wrong-type']) {
      mocks.isSymbol.mockReturnValue(result)
      expect(toNumber(value)).toBeNaN()
    }
    expect(mocks.isSymbol).toHaveBeenCalledTimes(6)
    const error = new Error('isSymbol')
    mocks.isSymbol.mockImplementationOnce(() => { throw error })
    expect(() => toNumber('1')).toThrow(error)
  })

  it('isolates isObject classification and error propagation', () => {
    const value = {
      valueOf: vi.fn(() => 4),
      [Symbol.toPrimitive]: vi.fn(() => 5),
    }
    for (const result of [true, false, undefined, null, NaN, 'wrong-type']) {
      mocks.isObject.mockReturnValue(result)
      const callCount = mocks.isObject.mock.calls.length
      expect(typeof toNumber(value)).toBe('number')
      const calls = mocks.isObject.mock.calls.slice(callCount)
      expect(calls[0][0]).toBe(value)
      expect(calls).toHaveLength(result ? 2 : 1)
      if (result) expect(calls[1][0]).toBe(4)
    }
    const error = new Error('isObject')
    mocks.isObject.mockImplementationOnce(() => { throw error })
    expect(() => toNumber({})).toThrow(error)
  })
})

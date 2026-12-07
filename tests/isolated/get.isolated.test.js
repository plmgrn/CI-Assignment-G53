import { beforeEach, describe, expect, it, vi } from 'vitest'

const mocks = vi.hoisted(() => ({
  baseGet: vi.fn(),
}))

vi.mock('../../src/.internal/baseGet.js', () => ({ default: mocks.baseGet }))

import get from '../../src/get.js'

describe('get direct-dependency isolation', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('isolates baseGet forwarding, default selection, and exception propagation', () => {
    const object = { a: 1 }
    const path = 'a'
    const fallback = 'fallback'
    for (const result of [1, null, NaN, 'wrong-type']) {
      mocks.baseGet.mockReturnValueOnce(result)
      expect(get(object, path, fallback)).toBe(result)
      expect(mocks.baseGet).toHaveBeenLastCalledWith(object, path)
    }
    mocks.baseGet.mockReturnValueOnce(undefined)
    expect(get(object, path, fallback)).toBe(fallback)
    expect(mocks.baseGet).toHaveBeenLastCalledWith(object, path)
    const error = new Error('baseGet')
    mocks.baseGet.mockImplementationOnce(() => { throw error })
    expect(() => get(object, path, fallback)).toThrow(error)
    expect(get(null, path, fallback)).toBe(fallback)
    expect(mocks.baseGet).toHaveBeenCalledTimes(6)
  })
})

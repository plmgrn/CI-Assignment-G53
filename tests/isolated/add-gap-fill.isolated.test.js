import { describe, expect, it, vi } from 'vitest'

const mocks = vi.hoisted(() => {
  const operation = vi.fn()
  return {
    createMathOperation: vi.fn((callback) => {
      operation.mockImplementation(callback)
      return operation
    }),
    operation,
  }
})

vi.mock('../../src/.internal/createMathOperation.js', () => ({ default: mocks.createMathOperation }))

import add from '../../src/add.js'
const factoryCall = mocks.createMathOperation.mock.calls[0]

describe('add direct-dependency isolation', () => {
  it('isolates createMathOperation configuration and returned values', async () => {
    const [operator, defaultValue] = factoryCall
    expect(factoryCall).toHaveLength(2)
    expect(typeof operator).toBe('function')
    expect(defaultValue).toBe(0)
    expect(operator(6, 4)).toBe(10)
    for (const result of [undefined, null, NaN, 'wrong-type']) {
      mocks.operation.mockReturnValueOnce(result)
      expect(add(2, 3)).toBe(result)
    }
    const returnedFunction = vi.fn((value) => value)
    mocks.operation.mockReturnValueOnce(returnedFunction)
    expect(add(2, 3)).toBe(returnedFunction)
    const error = new Error('factory')
    await vi.resetModules()
    vi.doMock('../../src/.internal/createMathOperation.js', () => ({
      default: () => { throw error },
    }))
    await expect(import('../../src/add.js')).rejects.toBe(error)
  })
})

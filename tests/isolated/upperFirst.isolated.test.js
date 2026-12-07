import { describe, expect, it, vi } from 'vitest'

const mocks = vi.hoisted(() => ({
  createCaseFirst: vi.fn(() => vi.fn()),
}))

vi.mock('../../src/.internal/createCaseFirst.js', () => ({ default: mocks.createCaseFirst }))

import upperFirst from '../../src/upperFirst.js'

const factoryMethod = mocks.createCaseFirst.mock.calls[0]?.[0]
const caseFirst = mocks.createCaseFirst.mock.results[0].value

describe('upperFirst direct-dependency isolation', () => {
  it('isolates createCaseFirst factory configuration and returned function', async () => {
    expect(factoryMethod).toBe('toUpperCase')
    expect(caseFirst).toBeTypeOf('function')
    for (const result of [undefined, null, NaN, 'wrong-type']) {
      caseFirst.mockReturnValueOnce(result)
      expect(upperFirst('value')).toBe(result)
    }
    const error = new Error('returned function')
    caseFirst.mockImplementationOnce(() => { throw error })
    expect(() => upperFirst('value')).toThrow(error)

    const factoryError = new Error('factory')
    await vi.resetModules()
    vi.doMock('../../src/.internal/createCaseFirst.js', () => ({
      default: () => { throw factoryError },
    }))
    await expect(import('../../src/upperFirst.js')).rejects.toBe(factoryError)
  })
})

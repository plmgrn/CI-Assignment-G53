import { beforeEach, describe, expect, it, vi } from 'vitest'

//the mock must exist before add.js is imported, so create it with vi.hoisted
const { createMathOperationMock } = vi.hoisted(() => ({
  //identity stub: returns the operator itself, so only add's own logic is exercised
  createMathOperationMock: vi.fn((operator) => operator),
}))

//replace the real helper for every import of it in this file
vi.mock('../../src/.internal/createMathOperation.js', () => ({
  default: createMathOperationMock,
}))

import add from '../../src/add.js'

//capture the call made while add.js was imported, so mock resets cannot erase it
const [operator, defaultValue] = createMathOperationMock.mock.calls[0]
const factoryCallCount = createMathOperationMock.mock.calls.length

describe('[unit, isolated] add (createMathOperation stubbed)', () => {
  beforeEach(() => {
    vi.resetAllMocks()
  })

  it('creates its function with createMathOperation exactly once', () => {
    expect(factoryCallCount).toBe(1)
  })

  it('passes 0 as the default value for the helper', () => {
    expect(defaultValue).toBe(0)
  })

  it('passes an operator that adds its two operands', () => {
    expect(operator(6, 4)).toBe(10)
    expect(operator(1.25, 2.5)).toBe(3.75)
  })

  it('exports the function returned by the helper unchanged', () => {
    //with the identity stub, add is the operator itself
    expect(add).toBe(operator)
  })

  it('leaves undefined and string handling to the helper, not to the operator', () => {
    //the bare operator uses plain +, so it differs from the real add on these inputs
    expect(operator(7, undefined)).toBeNaN()
    expect(operator('6', '4')).toBe('64')
  })
})
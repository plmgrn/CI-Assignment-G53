import { describe, expect, it, vi } from 'vitest'

describe('documented behavior after module initialization', () => {
  it('adds the documented operands after loading the module', async () => {
    vi.resetModules()
    const { default: add } = await import('../../src/add.js')

    expect(add(6, 4)).toBe(10)
  })

  it('uppercases the documented string after loading the module', async () => {
    vi.resetModules()
    const { default: upperFirst } = await import('../../src/upperFirst.js')

    expect(upperFirst('fred')).toBe('Fred')
  })

  it('converts the documented numeric string after loading the module', async () => {
    vi.resetModules()
    const { default: toNumber } = await import('../../src/toNumber.js')

    expect(toNumber('3.2')).toBe(3.2)
  })
})

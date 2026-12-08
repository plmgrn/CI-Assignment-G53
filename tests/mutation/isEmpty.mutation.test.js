import { describe, expect, it } from 'vitest'
import isEmpty from '../../src/isEmpty.js'

describe('isEmpty', () => {
  it.each([
    { label: 'treats null as empty', value: null, expected: true },
    { label: 'treats an empty array as empty', value: [], expected: true },
    { label: 'treats a populated array as nonempty', value: [1], expected: false },
    { label: 'treats an empty string as empty', value: '', expected: true },
    { label: 'treats a populated string as nonempty', value: 'a', expected: false },
    { label: 'treats an empty jQuery-like object as empty', value: { length: 0, splice() {} }, expected: true },
    { label: 'treats an empty Map as empty', value: new Map(), expected: true },
    { label: 'treats a populated Map as nonempty', value: new Map([['a', 1]]), expected: false },
    { label: 'treats an empty Set as empty', value: new Set(), expected: true },
    { label: 'treats a populated Set as nonempty', value: new Set([1]), expected: false },
    { label: 'ignores inherited properties', value: Object.create({ inherited: 1 }), expected: true },
    { label: 'detects an own property', value: { own: 1 }, expected: false },
    { label: 'treats an empty object as empty', value: {}, expected: true },
    { label: 'detects an own key', value: { key: 1 }, expected: false },
  ])('$label', ({ value, expected }) => {
    expect(isEmpty(value)).toBe(expected)
  })

  it('treats an array as array-like even when its splice method is overwritten', () => {
    const arrayWithoutSplice = []
    arrayWithoutSplice.splice = undefined
    // Arrays must be recognised by Array.isArray, not by duck-typing on splice; own keys must not make it nonempty.
    expect(isEmpty(arrayWithoutSplice)).toBe(true)
  })

  it('uses the length of a sparse array rather than its own keys', () => {
    // new Array(3) has no own index keys, but its length is 3, so it is nonempty.
    expect(isEmpty(new Array(3))).toBe(false)
  })

  it.each([
    { label: 'an empty typed array', value: new Uint8Array(0), expected: true },
    { label: 'a populated typed array', value: new Uint8Array(2), expected: false },
    { label: 'empty arguments', value: (function () { return arguments })(), expected: true },
    { label: 'populated arguments', value: (function () { return arguments })(1), expected: false },
    { label: 'undefined', value: undefined, expected: true },
    { label: 'a number', value: 5, expected: true },
    { label: 'a boolean', value: true, expected: true },
    { label: 'a function', value: () => {}, expected: true },
    { label: 'an empty prototype object', value: class Empty {}.prototype, expected: true },
    { label: 'a prototype object with an own property', value: Object.assign(class Filled {}.prototype, { own: 1 }), expected: false },
  ])('classifies $label', ({ value, expected }) => {
    expect(isEmpty(value)).toBe(expected)
  })
})

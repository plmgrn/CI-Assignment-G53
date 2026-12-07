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
})

import { describe, expect, it } from 'vitest'
import get from '../../src/get.js'

describe('get', () => {
  it.each([
    { label: 'returns the fallback for a null object', object: null, path: 'a', fallback: 'fallback', expected: 'fallback' },
    { label: 'returns the fallback for undefined', object: { a: undefined }, path: 'a', fallback: 'fallback', expected: 'fallback' },
    { label: 'returns null rather than the fallback', object: { a: null }, path: 'a', fallback: 'fallback', expected: null },
    { label: 'returns 3 rather than the fallback', object: { a: 3 }, path: 'a', fallback: 'fallback', expected: 3 },
    { label: 'returns 1 rather than the fallback', object: { a: 1 }, path: 'a', fallback: 'fallback', expected: 1 },
    { label: 'resolves a nested path without a default', object: { a: [{ b: { c: 3 } }] }, path: 'a[0].b.c', fallback: undefined, expected: 3 },
    { label: 'resolves a nested path with a default', object: { a: [{ b: 3 }] }, path: 'a[0].b', fallback: 'fallback', expected: 3 },
  ])('$label', ({ object, path, fallback, expected }) => {
    expect(get(object, path, fallback)).toBe(expected)
  })
})

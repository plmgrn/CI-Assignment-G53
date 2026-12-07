import { describe, expect, it } from 'vitest'
import get from '../../src/get.js'
import { hostileInputs } from '../helpers/hostile-inputs.js'
import { checkGetHostileInvariants } from '../helpers/hostile-invariants.js'
import { exerciseGap } from '../helpers/gap-fill.js'

describe('get gap-fill coverage', () => {
  it('retrieves search fields and defaults an absent optional field', () => exerciseGap('retrieves search fields and defaults an absent optional field'))
  it('checks hostile object, path, and default-value parameters', () => exerciseGap('checks hostile object, path, and default-value parameters'))
  it('checks swapped arguments and interleaved path lookups', () => exerciseGap('checks swapped arguments and interleaved path lookups'))
  it('composes real get with real isEmpty for search results', () => exerciseGap('composes real get with real isEmpty for search results'))
  it('checks get path parameter independently', () => exerciseGap('checks get path parameter independently'))
  it('checks get object parameter independently', () => exerciseGap('checks get object parameter independently'))
  it('checks get defaultValue parameter independently', () => exerciseGap('checks get defaultValue parameter independently'))
})

describe('get hostile-input invariants', () => {
  it('preserves resolved values and missing-path defaults by reference', () => {
    checkGetHostileInvariants(get, hostileInputs())
  }, 10_000)
})

describe('get', () => {
  describe('documented behavior', () => {
    it('resolves a nested value from a string path', () => {
      const object = { a: [{ b: { c: 3 } }] }

      expect(get(object, 'a[0].b.c')).toBe(3)
    })

    describe('shop scenario 2.1.1', () => {
      it('get(product, "producer.name") returns the producer of a product', () => {
        const product = { producer: { name: 'Local Farm' } }

        expect(get(product, 'producer.name')).toBe('Local Farm')
      })

      it('get(product, "category", "Uncategorised") returns the default for a missing category', () => {
        expect(get({ name: 'Apple' }, 'category', 'Uncategorised')).toBe('Uncategorised')
      })

      it('get(product, "ingredients", []) returns the default for missing ingredients', () => {
        const defaultIngredients = []

        expect(get({ name: 'Apple' }, 'ingredients', defaultIngredients)).toBe(defaultIngredients)
      })
    })

    it('resolves the same nested value from an array path', () => {
      const object = { a: [{ b: { c: 3 } }] }

      expect(get(object, ['a', '0', 'b', 'c'])).toBe(3)
    })

    it('returns the supplied default when the resolved value is undefined', () => {
      expect(get({ a: {} }, 'a.b.c', 'default')).toBe('default')
    })

    it('returns undefined for a missing path when no default is supplied', () => {
      expect(get({ a: {} }, 'a.b')).toBeUndefined()
    })

    it('returns an existing top-level value', () => {
      expect(get({ name: 'Ada' }, 'name')).toBe('Ada')
    })

    it('does not replace a resolved null with the default', () => {
      expect(get({ value: null }, 'value', 'default')).toBeNull()
    })

    it.each([
      ['zero', 0],
      ['empty string', ''],
      ['false', false],
    ])('returns a stored %s instead of the default', (_label, value) => {
      expect(get({ value }, 'value', 'default')).toBe(value)
    })

    it('returns the exact stored reference for an object-valued path', () => {
      const value = { nested: true }

      expect(get({ value }, 'value')).toBe(value)
    })

    it('returns the stored value or default by reference when they differ', () => {
      const value = { kind: 'stored' }
      const defaultValue = { kind: 'default' }

      expect(get({ value }, 'value', defaultValue)).toBe(value)
      expect(get({}, 'value', defaultValue)).toBe(defaultValue)
    })
  })

  describe('boundary and path behavior', () => {
    it('resolves a single-segment path supplied as an array', () => {
      expect(get({ value: 7 }, ['value'])).toBe(7)
    })

    it('resolves a ten-segment nested path', () => {
      const object = {
        a: {
          b: {
            c: {
              d: {
                e: {
                  f: {
                    g: {
                      h: {
                        i: { j: 10 },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      }

      expect(get(object, 'a.b.c.d.e.f.g.h.i.j')).toBe(10)
    })

    it.each([
      [0, 'first'],
      [1, 'middle'],
      [2, 'last'],
    ])('resolves array index %i', (index, expected) => {
      expect(get({ items: ['first', 'middle', 'last'] }, `items[${index}]`)).toBe(expected)
    })

    it('returns the default for an array index just beyond the last element', () => {
      expect(get({ items: ['only'] }, 'items[1]', 'missing')).toBe('missing')
    })
  })

  describe('edge cases', () => {

    it.each([
      [-1, 'negative'],
      [3, 'length'],
      [4, 'beyond length'],
    ])('checks array index %i (%s)', (index) => {
      expect(get({ items: ['first', 'middle', 'last'] }, `items[${index}]`, 'missing')).toBe('missing')
    })

    it('uses a literal dotted key when it exists on the object', () => {
      expect(get({ 'a.b': 8 }, 'a.b')).toBe(8)
    })

    it('distinguishes a nested path from a literal dotted key when both exist', () => {
      expect(get({ 'a.b': 'literal', a: { b: 'nested' } }, 'a.b')).toBe('literal')
    })

    it('resolves a Unicode property name', () => {
      expect(get({ '東京': { '🍎': 4 } }, '東京.🍎')).toBe(4)
    })

    it.each([
      ['null', null],
      ['undefined', undefined],
    ])('returns the default when the object is %s', (_label, object) => {
      expect(get(object, 'value', 'fallback')).toBe('fallback')
    })

    it.each([
      ['string', 'abc'],
      ['number', 42],
      ['boolean', true],
      ['bigint', 12n],
      ['symbol', Symbol('value')],
    ])('checks a %s object input', (_label, object) => {
      expect(get(object, 'missing', 'fallback')).toBe('fallback')
    })

    it('uses the default when a path crosses a null intermediate value', () => {
      expect(get({ a: null }, 'a.b', 'fallback')).toBe('fallback')
    })

    it('uses the default when a path crosses an undefined intermediate value', () => {
      expect(get({ a: undefined }, 'a.b', 'fallback')).toBe('fallback')
    })

    it.each([
      ['empty string', ''],
      ['empty array', []],
    ])('checks an %s path', (_label, path) => {
      expect(get({ value: 1 }, path, 'fallback')).toBe('fallback')
    })

    it('checks a null path against a property with the matching coerced key', () => {
      expect(get({ null: 'null-key' }, null)).toBe('null-key')
    })

    it('checks a numeric path against a property with the matching key', () => {
      expect(get({ 3: 'three' }, 3)).toBe('three')
    })

    it('checks a symbol path segment', () => {
      const key = Symbol('key')
      expect(get({ [key]: 'symbol value' }, [key])).toBe('symbol value')
    })

    it('checks a path array with mixed string and numeric segments', () => {
      expect(get({ items: [{ value: 'mixed path' }] }, ['items', 0, 'value'])).toBe('mixed path')
    })

    it('checks BigInt and negative-zero path segments', () => {
      expect(get({ 2: 'bigint key', '-0': 'negative zero key' }, [2n])).toBe('bigint key')
      expect(get({ 0: 'zero key', '-0': 'negative zero key' }, [-0])).toBe('negative zero key')
    })

    it('checks NaN, infinity, and very large or small numeric path segments', () => {
      expect(get({ NaN: 'not a number', Infinity: 'infinite', 9007199254740991: 'large' }, [NaN])).toBe('not a number')
      expect(get({ NaN: 'not a number', Infinity: 'infinite' }, [Infinity])).toBe('infinite')
      expect(get({ 9007199254740991: 'large' }, [Number.MAX_SAFE_INTEGER])).toBe('large')
      expect(get({ '1e-300': 'small' }, [1e-300])).toBe('small')
    })

    it('checks a sparse path array', () => {
      const path = [, 'value']

      expect(get({ undefined: { value: 'sparse segment' } }, path)).toBe('sparse segment')
    })

    it('checks an array-like object as the query object', () => {
      expect(get({ 0: 'first', length: 1 }, '0')).toBe('first')
    })

    it('checks sparse array elements and duplicate path segments', () => {
      const sparse = [, 'present']

      expect(get({ items: sparse }, 'items[0]', 'hole')).toBe('hole')
      expect(get({ value: { value: 'repeated' } }, ['value', 'value'])).toBe('repeated')
    })

    it('checks an inherited property lookup', () => {
      const object = Object.create({ inherited: 'prototype value' })

      expect(get(object, 'inherited')).toBe('prototype value')
    })

    describe('mutation and consistency', () => {
      it('does not mutate the object or array path while resolving a value', () => {
        const object = { items: [{ value: 5 }] }
        const path = ['items', '0', 'value']
        const originalObject = { items: [{ value: 5 }] }
        const originalPath = [...path]

        expect(get(object, path)).toBe(5)
        expect(object).toEqual(originalObject)
        expect(path).toEqual(originalPath)
      })

      it('leaves the default value unchanged when returning it', () => {
        const defaultValue = { nested: ['unchanged'] }

        expect(get({}, 'missing', defaultValue)).toBe(defaultValue)
        expect(defaultValue).toEqual({ nested: ['unchanged'] })
      })

      it('returns a consistent result across repeated calls', () => {
        const object = { a: [{ b: 3 }] }

        expect(get(object, 'a[0].b')).toBe(3)
        expect(get(object, 'a[0].b')).toBe(3)
      })

      it('reads a getter-backed path property once', () => {
        let reads = 0
        const object = Object.defineProperty({}, 'value', {
          get() {
            reads += 1
            return 11
          },
        })

        expect(get(object, 'value')).toBe(11)
        expect(reads).toBe(1)
      })

      it('does not share cached string-path results between different objects', () => {
        expect(get({ a: { b: 'first' } }, 'a.b')).toBe('first')
        expect(get({ a: { b: 'second' } }, 'a.b')).toBe('second')
      })
    })

    describe('additional edge cases', () => {
      it('checks a missing top-level property on primitive strings and numbers', () => {
        expect(get('abc', 'missing', 'fallback')).toBe('fallback')
        expect(get(42, 'missing', 'fallback')).toBe('fallback')
      })

      it('checks nullish objects without a default', () => {
        expect(get(null, 'value')).toBeUndefined()
        expect(get(undefined, 'value')).toBeUndefined()
      })

      it('checks an object path with an array-like query object', () => {
        const path = { toString: () => 'value' }

        expect(get({ value: 'coerced path' }, path)).toBe('coerced path')
      })

      it('checks escaped-dot string path syntax', () => {
        expect(get({ a: { 'b.c': { 'd.e': 9 } } }, 'a.b\\.c["d.e"]')).toBeUndefined()
      })

      it('checks a string query object indexed by a string path', () => {
        expect(get('abc', '0')).toBe('a')
      })

      it('checks NaN, infinity, and negative zero as query objects', () => {
        expect(get(NaN, 'missing', 'fallback')).toBe('fallback')
        expect(get(Infinity, 'missing', 'fallback')).toBe('fallback')
        expect(get(-0, 'missing', 'fallback')).toBe('fallback')
      })

      it('checks an exception thrown by a path getter', () => {
        const object = Object.defineProperty({}, 'value', {
          get() {
            throw new Error('getter failed')
          },
        })

        expect(() => get(object, 'value')).toThrow('getter failed')
      })
    })
  })
})

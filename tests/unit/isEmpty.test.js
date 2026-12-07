import { describe, expect, it } from 'vitest'
import { Buffer } from 'node:buffer'
import isEmpty from '../../src/isEmpty.js'
import { hostileInputs } from '../helpers/hostile-inputs.js'
import { checkIsEmptyHostileInvariants } from '../helpers/hostile-invariants.js'
import { exerciseGap } from '../helpers/gap-fill.js'

describe('isEmpty gap-fill coverage', () => {
  it('distinguishes empty search results from populated results and optional fields', () => exerciseGap('distinguishes empty search results from populated results and optional fields'))
  it('checks primitive, collection, proxy, getter, and size checks', () => exerciseGap('checks primitive, collection, proxy, getter, and size checks'))
  it('checks a real get result with real isEmpty', () => exerciseGap('checks a real get result with real isEmpty'))
})

describe('isEmpty hostile-input invariants', () => {
  it('returns booleans and preserves hostile collection contents', () => {
    checkIsEmptyHostileInvariants(isEmpty, hostileInputs())
  }, 10_000)
})

describe('isEmpty', () => {
  describe('normal behavior', () => {
    it('returns true for null, true, and 1', () => {
      expect(isEmpty(null)).toBe(true)
      expect(isEmpty(true)).toBe(true)
      expect(isEmpty(1)).toBe(true)
    })

    it('returns false for a non-empty array, string, and object', () => {
      expect(isEmpty([1, 2, 3])).toBe(false)
      expect(isEmpty('abc')).toBe(false)
      expect(isEmpty({ a: 1 })).toBe(false)
    })

    it('returns false for a mixed array with duplicates and nested empty values', () => {
      const shared = { value: 1 }

      expect(isEmpty([shared, undefined, shared, [], 'x'])).toBe(false)
    })

    it('returns true for an object with no own enumerable string keys', () => {
      expect(isEmpty({})).toBe(true)
    })

    it('returns true for an empty string', () => {
      expect(isEmpty('')).toBe(true)
    })

    it('returns true for an empty array', () => {
      expect(isEmpty([])).toBe(true)
    })

    it('judges Map and Set values by size', () => {
      expect(isEmpty(new Map())).toBe(true)
      expect(isEmpty(new Map([['key', undefined]]))).toBe(false)
      expect(isEmpty(new Set())).toBe(true)
      expect(isEmpty(new Set([undefined]))).toBe(false)
    })

    it('judges arguments objects by length', () => {
      const emptyArguments = (function () { return arguments })()
      const populatedArguments = (function () { return arguments })(undefined)

      expect(isEmpty(emptyArguments)).toBe(true)
      expect(isEmpty(populatedArguments)).toBe(false)
    })

    it('judges buffers and jQuery-like collections by length', () => {
      expect(isEmpty(Buffer.alloc(0))).toBe(true)
      expect(isEmpty(Buffer.from([0]))).toBe(false)
      expect(isEmpty({ 0: undefined, length: 1, splice() {} })).toBe(false)
      expect(isEmpty({ length: 0, splice() {} })).toBe(true)
    })

    it('judges typed arrays by length', () => {
      expect(isEmpty(new Uint8Array(0))).toBe(true)
      expect(isEmpty(new Uint8Array([0]))).toBe(false)
    })
  })

  describe('boundary behavior', () => {
    it('distinguishes arrays with zero and one slot, including a sparse slot', () => {
      expect(isEmpty([])).toBe(true)
      expect(isEmpty([undefined])).toBe(false)
      expect(isEmpty(new Array(1))).toBe(false)
    })

    it('distinguishes objects with zero and one own enumerable string key', () => {
      expect(isEmpty({})).toBe(true)
      expect(isEmpty({ key: undefined })).toBe(false)
    })

    it('distinguishes strings with zero and one code unit', () => {
      expect(isEmpty('')).toBe(true)
      expect(isEmpty('x')).toBe(false)
    })

    it('distinguishes Map and Set values with zero and one entry', () => {
      expect(isEmpty(new Map())).toBe(true)
      expect(isEmpty(new Map([[1, 2]]))).toBe(false)
      expect(isEmpty(new Set())).toBe(true)
      expect(isEmpty(new Set([1]))).toBe(false)
    })

    it('handles the largest valid array-like length without treating it as empty', () => {
      expect(isEmpty({ length: Number.MAX_SAFE_INTEGER, splice() {} })).toBe(false)
    })

    it('counts own enumerable keys on a function prototype object', () => {
      function Example() {}
      Example.prototype.visible = true

      expect(isEmpty(Example.prototype)).toBe(false)
    })

    it('treats a Unicode string with nonzero length as non-empty', () => {
      expect(isEmpty('🙂')).toBe(false)
    })
  })

  describe('invalid input and unusual values', () => {
    it('returns true for null', () => {
      expect(isEmpty(null)).toBe(true)
    })

    it.each([
      ['zero', 0],
      ['negative zero', -0],
      ['NaN', NaN],
      ['positive infinity', Infinity],
      ['negative infinity', -Infinity],
      ['a very large finite number', Number.MAX_VALUE],
      ['a very small finite number', Number.MIN_VALUE],
      ['a BigInt', 1n],
      ['a Symbol', Symbol('value')],
      ['false', false],
    ])('checks %s as empty', (_label, value) => {
      expect(isEmpty(value)).toBe(true)
    })

    it('returns false for nested and cyclic objects with an own enumerable key', () => {
      const cyclic = {}
      cyclic.self = cyclic

      expect(isEmpty({ nested: { value: [] } })).toBe(false)
      expect(isEmpty(cyclic)).toBe(false)
    })

    it('ignores inherited, non-enumerable, and symbol-keyed properties', () => {
      const inherited = Object.create({ inherited: true })
      const nonEnumerable = {}
      const symbolKeyed = { [Symbol('key')]: true }
      Object.defineProperty(nonEnumerable, 'hidden', { value: true })

      expect(isEmpty(inherited)).toBe(true)
      expect(isEmpty(nonEnumerable)).toBe(true)
      expect(isEmpty(symbolKeyed)).toBe(true)
    })

    it('does not need to evaluate an enumerable property getter to detect its key', () => {
      let getterCalls = 0
      const value = Object.defineProperty({}, 'key', {
        enumerable: true,
        get() {
          getterCalls += 1
          return undefined
        },
      })

      expect(isEmpty(value)).toBe(false)
      expect(getterCalls).toBe(0)
    })

    it('[BUG: spoofed Map detection] does not mistake an object spoofing the Map tag for an empty Map', () => {
      const mapLike = { size: 0, [Symbol.toStringTag]: 'Map' }

      expect(isEmpty(mapLike)).toBe(false)
    })

    it('[BUG: spoofed Set detection] does not mistake an object spoofing the Set tag for an empty Set', () => {
      const setLike = { size: 0, [Symbol.toStringTag]: 'Set' }

      expect(isEmpty(setLike)).toBe(false)
    })
  })

  describe('edge cases', () => {
    it('checks undefined as empty', () => {
      expect(isEmpty(undefined)).toBe(true)
    })

    it('treats a plain length-only object according to its own enumerable keys', () => {
      expect(isEmpty({ length: 0 })).toBe(false)
    })

    it('checks boxed empty and non-empty strings', () => {
      expect(isEmpty(new String(''))).toBe(true)
      expect(isEmpty(new String('x'))).toBe(false)
    })

    it.each([
      ['negative length', -1],
      ['fractional length', 0.5],
      ['string length', '0'],
      ['length above MAX_SAFE_INTEGER', Number.MAX_SAFE_INTEGER + 1],
    ])('checks a splice-like object with %s', (_label, length) => {
      expect(isEmpty({ length, splice() {} })).toBe(false)
    })

    it('propagates an exception from an array-like length getter', () => {
      const value = {
        get length() {
          throw new Error('length access')
        },
      }

      expect(() => isEmpty(value)).toThrow('length access')
    })

    it('propagates an exception from proxy own-key reflection', () => {
      const value = new Proxy({}, {
        ownKeys() {
          throw new Error('ownKeys access')
        },
      })

      expect(() => isEmpty(value)).toThrow('ownKeys access')
    })
  })

  describe('shop scenario', () => {
    it('empty search results array triggers the "no products found" state', () => {
      expect(isEmpty([])).toBe(true)
    })

    it('missing optional product fields (category, ingredients) are detected as empty', () => {
      const product = { name: 'Apple' }

      expect(isEmpty(product.category)).toBe(true)
      expect(isEmpty(product.ingredients)).toBe(true)
    })
  })

  describe('mutation and repeatability', () => {
    it('leaves arrays and objects unchanged', () => {
      const array = Object.freeze([undefined, { nested: true }])
      const object = Object.freeze({ nested: [1, 2] })

      expect(isEmpty(array)).toBe(false)
      expect(isEmpty(object)).toBe(false)
      expect(array).toEqual([undefined, { nested: true }])
      expect(object).toEqual({ nested: [1, 2] })
    })

    it('returns stable results for repeated and interleaved calls', () => {
      const populated = { key: 1 }
      const empty = {}

      expect(isEmpty(populated)).toBe(false)
      expect(isEmpty(empty)).toBe(true)
      expect(isEmpty(populated)).toBe(false)
      expect(isEmpty(empty)).toBe(true)
    })

    it('does not mutate Map or Set contents', () => {
      const map = new Map([['key', 1]])
      const set = new Set([1])

      expect(isEmpty(map)).toBe(false)
      expect(isEmpty(set)).toBe(false)
      expect([...map]).toEqual([['key', 1]])
      expect([...set]).toEqual([1])
    })
  })
})

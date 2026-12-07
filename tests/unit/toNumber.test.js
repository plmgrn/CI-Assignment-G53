import { describe, expect, it, vi } from 'vitest'
import toNumber from '../../src/toNumber.js'
import { hostileInputs } from '../helpers/hostile-inputs.js'
import { checkToNumberHostileInvariants } from '../helpers/hostile-invariants.js'
import { exerciseGap } from '../helpers/gap-fill.js'

describe('toNumber gap-fill coverage', () => {
  it('parses a decimal-point producer price as the corresponding number', () => {
    expect(toNumber('12.30')).toBe(12.3)
  })
  it('[BUG: comma-decimal producer price] normalizes a decimal-comma producer price to the corresponding number', () => {
    expect(toNumber('12,30')).toBe(12.3)
  })
  it('checks the full primitive, wrapper, and hostile-object conversion matrix', () => exerciseGap('checks the full primitive, wrapper, and hostile-object conversion matrix'))
  it('[BUG: incorrect price clamping] feeds a parsed price into real clamp', () => exerciseGap('feeds a parsed price into real clamp'))
})

describe('toNumber hostile-input invariants', () => {
  it('returns numeric results or Error instances and is idempotent', () => {
    checkToNumberHostileInvariants(toNumber, hostileInputs())
  }, 10_000)
})

describe('toNumber', () => {
  describe('documentation (JSDoc examples)', () => {
    it('returns 3.2 for the number example', () => {
      expect(toNumber(3.2)).toBe(3.2)
    })

    it('returns Number.MIN_VALUE for the smallest positive number example', () => {
      expect(toNumber(Number.MIN_VALUE)).toBe(5e-324)
    })

    it('returns Infinity for the Infinity example', () => {
      expect(toNumber(Infinity)).toBe(Infinity)
    })

    it('converts the string example to the number 3.2', () => {
      expect(toNumber('3.2')).toBe(3.2)
    })
  })

  describe('restored BASE cases', () => {
    it('toNumber(3.2) is 3.2', () => {
      expect(toNumber(3.2)).toBe(3.2)
    })

    it('toNumber(Number.MIN_VALUE) is 5e-324', () => {
      expect(toNumber(Number.MIN_VALUE)).toBe(5e-324)
    })

    it('toNumber(Infinity) is Infinity', () => {
      expect(toNumber(Infinity)).toBe(Infinity)
    })

    it('toNumber("3.2") is 3.2', () => {
      expect(toNumber('3.2')).toBe(3.2)
    })

    it('binary string "0b101" converts to 5 (verify)', () => {
      expect(toNumber('0b101')).toBe(5)
    })

    it('octal string "0o7" converts to 7 (verify)', () => {
      expect(toNumber('0o7')).toBe(7)
    })

    it('invalid signed hex "-0x1" gives NaN (verify)', () => {
      expect(toNumber('-0x1')).toBeNaN()
    })

    it('symbol input gives NaN', () => {
      expect(toNumber(Symbol('value'))).toBeNaN()
    })

    it('integer number passes through unchanged', () => {
      expect(toNumber(42)).toBe(42)
    })

    it('decimal string with a point "3.50" gives 3.5', () => {
      expect(toNumber('3.50')).toBe(3.5)
    })

    it('string with surrounding whitespace " 42 " gives 42', () => {
      expect(toNumber(' 42 ')).toBe(42)
    })

    it('exponent string "1e3" gives 1000', () => {
      expect(toNumber('1e3')).toBe(1000)
    })

    it('negative number string "-7" gives -7', () => {
      expect(toNumber('-7')).toBe(-7)
    })

    it('object with valueOf returning a number uses that number', () => {
      expect(toNumber({ valueOf: () => 8 })).toBe(8)
    })

    it('"abc" gives NaN', () => {
      expect(toNumber('abc')).toBeNaN()
    })

    it('undefined gives NaN', () => {
      expect(toNumber(undefined)).toBeNaN()
    })

    it('plain object {} gives NaN (verify)', () => {
      expect(toNumber({})).toBeNaN()
    })

    it('"1 2" gives NaN', () => {
      expect(toNumber('1 2')).toBeNaN()
    })

    it('"0x" and other malformed prefixes give NaN', () => {
      expect(toNumber('0x')).toBeNaN()
      expect(toNumber('0b102')).toBeNaN()
      expect(toNumber('0o8')).toBeNaN()
    })

    it('number, numeric string, and Number object of the same value give the same result', () => {
      expect(toNumber(5)).toBe(toNumber('5'))
      expect(toNumber(new Number(5))).toBe(toNumber(5))
    })

    it('all non-numeric strings give NaN', () => {
      for (const value of ['abc', '1 2', '0x', '3,50']) {
        expect(toNumber(value)).toBeNaN()
      }
    })

    it('null, "" and false give 0 (verify each)', () => {
      expect(toNumber(null)).toBe(0)
      expect(toNumber('')).toBe(0)
      expect(toNumber(false)).toBe(0)
    })

    it('true gives 1', () => {
      expect(toNumber(true)).toBe(1)
    })

    it('0, -0 and "0": check sign of zero with Object.is', () => {
      expect(Object.is(toNumber(0), 0)).toBe(true)
      expect(Object.is(toNumber(-0), -0)).toBe(true)
      expect(Object.is(toNumber('0'), 0)).toBe(true)
      expect(Object.is(toNumber('0'), -0)).toBe(false)
    })

    it('Number.MAX_VALUE and -Number.MAX_VALUE', () => {
      expect(toNumber(Number.MAX_VALUE)).toBe(Number.MAX_VALUE)
      expect(toNumber(-Number.MAX_VALUE)).toBe(-Number.MAX_VALUE)
    })

    it('Infinity and -Infinity', () => {
      expect(toNumber(Infinity)).toBe(Infinity)
      expect(toNumber(-Infinity)).toBe(-Infinity)
    })

    it('Number.MIN_VALUE', () => {
      expect(toNumber(Number.MIN_VALUE)).toBe(Number.MIN_VALUE)
    })

    it('Number.MAX_SAFE_INTEGER and one above it', () => {
      expect(toNumber(Number.MAX_SAFE_INTEGER)).toBe(Number.MAX_SAFE_INTEGER)
      expect(toNumber(Number.MAX_SAFE_INTEGER + 1)).toBe(9_007_199_254_740_992)
    })

    it('"" and " " (empty and whitespace only)', () => {
      expect(toNumber('')).toBe(0)
      expect(toNumber(' ')).toBe(0)
    })

    it('branch: already a number returns early', () => {
      const value = 12.5
      expect(toNumber(value)).toBe(value)
    })

    it('branch: symbol returns NaN', () => {
      expect(toNumber(Symbol('branch'))).toBeNaN()
    })

    it('branch: object converted through valueOf, then string path', () => {
      expect(toNumber({ valueOf: () => '8.5' })).toBe(8.5)
    })

    it('branch: non-string returns +value', () => {
      expect(toNumber(true)).toBe(+true)
    })

    it('branch: binary regex match, octal regex match, bad hex match, plain string', () => {
      expect(toNumber('0b11')).toBe(3)
      expect(toNumber('0o10')).toBe(8)
      expect(toNumber('-0x1')).toBeNaN()
      expect(toNumber('12')).toBe(12)
    })

    it('helper dependencies (isObject, isSymbol, trim) are not mocked unless they are separate modules (decide and document)', () => {
      expect(toNumber(' 3.2 ')).toBe(3.2)
      expect(toNumber(Symbol('value'))).toBeNaN()
    })

    it('valueOf stub via vi.fn() is called once for object input', () => {
      const valueOf = vi.fn(() => 8)

      expect(toNumber({ valueOf })).toBe(8)
      expect(valueOf).toHaveBeenCalledTimes(1)
    })

    it('uses Object.is or toBe(NaN)-style checks, so NaN vs 0 swaps are caught', () => {
      expect(toNumber('not numeric')).toBeNaN()
      expect(Object.is(toNumber('-0'), -0)).toBe(true)
    })

    it('asserts both 0 and -0 results', () => {
      expect(Object.is(toNumber(0), 0)).toBe(true)
      expect(Object.is(toNumber(-0), -0)).toBe(true)
    })

    it('asserts each prefix (0b, 0o, 0x) separately, so regex mutations are caught', () => {
      expect(toNumber('0b101')).toBe(5)
      expect(toNumber('0o7')).toBe(7)
      expect(toNumber('0x10')).toBe(16)
    })

    it('decimal string with comma "3,50": document actual result (expected NaN). If the shop must accept commas, normalise "," to "." BEFORE calling toNumber and test that wrapper separately', () => {
      expect(toNumber('3,50')).toBeNaN()
    })

    it('quantity input "2" gives 2 and "2.5" gives 2.5 (non-integer rejection is done elsewhere)', () => {
      expect(toNumber('2')).toBe(2)
      expect(toNumber('2.5')).toBe(2.5)
    })

    it('empty price field "" gives 0, so required-field check must happen before conversion', () => {
      expect(toNumber('')).toBe(0)
    })
  })

  describe('edge cases', () => {
    describe('boundary and special values', () => {
      it.each([
        [0, 0],
        [1, 1],
        [-1, -1],
        [Number.MAX_VALUE, Number.MAX_VALUE],
        [-Number.MAX_VALUE, -Number.MAX_VALUE],
        [Number.MAX_SAFE_INTEGER, Number.MAX_SAFE_INTEGER],
        [Number.MIN_SAFE_INTEGER, Number.MIN_SAFE_INTEGER],
        [NaN, NaN],
        [-Infinity, -Infinity],
      ])('preserves the observed result for number %s', (value, result) => {
        expect(toNumber(value)).toBe(result)
      })

      it('preserves negative zero for numeric and string inputs', () => {
        expect(Object.is(toNumber(-0), -0)).toBe(true)
        expect(Object.is(toNumber('-0'), -0)).toBe(true)
        expect(Object.is(toNumber('0'), -0)).toBe(false)
        expect(toNumber('0')).toBe(0)
      })

      it.each([
        ['', 0],
        [' ', 0],
        ['\t\n', 0],
        ['0', 0],
        ['3.50', 3.5],
        [' 42 ', 42],
        ['1e3', 1000],
        ['-7', -7],
        ['2', 2],
        ['2.5', 2.5],
        ['1e308', 1e308],
        ['1e309', Infinity],
        ['1e-324', 0],
        ['9007199254740993', 9007199254740992],
      ])('converts string %j to its observed numeric result', (value, result) => {
        expect(toNumber(value)).toBe(result)
      })

      it('returns NaN for a string containing a decimal comma', () => {
        expect(toNumber('3,50')).toBeNaN()
      })
    })

    describe('invalid and unusual inputs', () => {
      it.each([
        [undefined, NaN],
        [null, 0],
        [false, 0],
        [true, 1],
        ['abc', NaN],
        ['1 2', NaN],
        ['0x', NaN],
        ['0b102', NaN],
        ['0o8', NaN],
        ['-0x1', NaN],
        ['+0x1', NaN],
        ['0b101', 5],
        ['0o7', 7],
        ['0x10', 16],
        ['\u00a05\u00a0', 5],
        ['\u0665', NaN],
        ['\u22125', NaN],
      ])('converts input %j to its observed result', (value, result) => {
        expect(toNumber(value)).toBe(result)
      })

      it.each([
        ['an empty array', [], 0],
        ['a single-item array', [5], 5],
        ['a nested single-item array', [[5]], 5],
      ])('converts %s to the observed number', (_description, value, result) => {
        expect(toNumber(value)).toBe(result)
      })

      it.each([
        ['a symbol', Symbol('x')],
        ['a plain object', {}],
        ['an array with multiple values', [1, 2]],
        ['a sparse array', new Array(2)],
        ['an array-like object', { length: 1, 0: '5' }],
        ['an array with mixed element types', [1, '2']],
        ['an array with duplicate elements', [2, 2]],
      ])('returns NaN for %s', (_description, value) => {
        expect(toNumber(value)).toBeNaN()
      })

      it('throws TypeError when asked to convert a BigInt', () => {
        expect(() => toNumber(1n)).toThrow(TypeError)
      })

      it('propagates an error thrown by valueOf during coercion', () => {
        const error = new Error('coercion failed')
        const value = {
          valueOf() {
            throw error
          },
        }

        expect(() => toNumber(value)).toThrow(error)
      })

      it('returns NaN for an emoji string', () => {
        expect(toNumber('\u{1F600}')).toBeNaN()
      })
    })

    describe('coercion and side effects', () => {
      it('uses a valueOf result and invokes valueOf once', () => {
        let calls = 0
        const value = {
          valueOf() {
            calls += 1
            return '8'
          },
        }

        expect(toNumber(value)).toBe(8)
        expect(calls).toBe(1)
      })

      it('converts an object whose valueOf returns a number', () => {
        expect(toNumber({
          valueOf() {
            return 8
          },
        })).toBe(8)
      })

      it('converts number, numeric string, and Number wrapper inputs equivalently', () => {
        const wrapped = new Number(5)

        expect(toNumber(5)).toBe(5)
        expect(toNumber('5')).toBe(5)
        expect(toNumber(wrapped)).toBe(5)
      })

      it('uses the string form when valueOf returns an object', () => {
        const value = {
          valueOf() {
            return {
              toString() {
                return '6'
              },
            }
          },
        }

        expect(toNumber(value)).toBe(6)
      })

      it('does not mutate an ordinary object while converting it', () => {
        const object = { value: 5 }
        const originalObject = { ...object }

        expect(toNumber(object)).toBeNaN()
        expect(object).toEqual(originalObject)
      })

      it('does not mutate an ordinary array while converting it', () => {
        const array = [5, 6]
        const originalArray = [...array]

        expect(toNumber(array)).toBeNaN()
        expect(array).toEqual(originalArray)
      })

      it('returns the same result on repeated calls around an unrelated conversion', () => {
        const first = toNumber('42')

        toNumber('not a number')

        expect(toNumber('42')).toBe(first)
      })

      it('returns the same result when converting a value again', () => {
        const first = toNumber('42')

        expect(toNumber(first)).toBe(first)
      })

      it('converts a Number wrapper to a primitive without mutating it', () => {
        const value = new Number(5)

        const result = toNumber(value)

        expect(result).toBe(5)
        expect(typeof result).toBe('number')
        expect(value.valueOf()).toBe(5)
      })
    })
  })
})

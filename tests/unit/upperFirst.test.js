import { describe, expect, it } from 'vitest'
import upperFirst from '../../src/upperFirst.js'
import { hostileInputs } from '../helpers/hostile-inputs.js'
import { checkUpperFirstHostileInvariants } from '../helpers/hostile-invariants.js'
import { exerciseGap } from '../helpers/gap-fill.js'

describe('upperFirst gap-fill coverage', () => {
  it('normalizes the first character in producer product descriptions', () => exerciseGap('normalizes the first character in producer product descriptions'))
  it('checks hostile values, Unicode, and repeated upperFirst calls', () => exerciseGap('checks hostile values, Unicode, and repeated upperFirst calls'))
  it('formats a product name retrieved by real get', () => exerciseGap('formats a product name retrieved by real get'))
})

describe('upperFirst hostile-input invariants', () => {
  it('returns strings and preserves string tails across hostile inputs', () => {
    checkUpperFirstHostileInvariants(upperFirst, hostileInputs())
  }, 10_000)
})

describe('upperFirst', () => {
  describe('documented behavior', () => {
    it('uppercases the first character in the documented lowercase example', () => {
      expect(upperFirst('fred')).toBe('Fred')
    })

    it('leaves the documented uppercase example unchanged', () => {
      expect(upperFirst('FRED')).toBe('FRED')
    })

    it('uses the empty-string default when the argument is undefined', () => {
      expect(upperFirst()).toBe('')
      expect(upperFirst(undefined)).toBe('')
    })

    it('returns a string', () => {
      expect(typeof upperFirst('fred')).toBe('string')
    })
  })

  describe('normal and boundary strings', () => {
    it.each([
      ['a', 'A'],
      ['A', 'A'],
      ['fRED', 'FRED'],
      ['hello WORLD', 'Hello WORLD'],
      ['aaaa', 'Aaaa'],
      ['123abc', '123abc'],
      [' fred', ' fred'],
      ['!fred', '!fred'],
      ['-1 is negative', '-1 is negative'],
      ['äpfel', 'Äpfel'],
      ['leipä', 'Leipä'],
      ['Leipä', 'Leipä'],
      ['tuore, paikallinen', 'Tuore, paikallinen'],
      ['Åland', 'Åland'],
      ['e\u0301clair', 'E\u0301clair'],
      ['123', '123'],
    ])('changes only the first character of %j to produce %j', (input, expected) => {
      expect(upperFirst(input)).toBe(expected)
    })

    it('returns an empty string for an empty string', () => {
      expect(upperFirst('')).toBe('')
    })

    it('preserves the tail of a long string exactly', () => {
      const input = `a${'x'.repeat(10_000)}`
      expect(upperFirst(input)).toBe(`A${'x'.repeat(10_000)}`)
    })

    it('preserves a leading astral symbol and the remaining text', () => {
      expect(upperFirst('😀tail')).toBe('😀tail')
    })

    it('uppercases an astral letter as one character', () => {
      expect(upperFirst('𐐨abc')).toBe('𐐀abc')
    })

    it('allows uppercase conversion to expand the first character', () => {
      expect(upperFirst('ßeta')).toBe('SSeta')
    })

    it('non-ASCII first letter: "ä" gives "Ä", "ö" gives "Ö", "å" gives "Å" (Finnish product names)', () => {
      expect(upperFirst('ä')).toBe('Ä')
      expect(upperFirst('ö')).toBe('Ö')
      expect(upperFirst('å')).toBe('Å')
    })

    it('branch: empty string / no first character', () => {
      expect(upperFirst('')).toBe('')
    })

    it('branch: string with surrogate pair vs plain string', () => {
      for (const value of ['😀tail', 'fred', 'ßeta']) {
        expect(upperFirst(value).slice(upperFirst(value[0]).length)).toBe(value.slice(1))
      }
    })

    it('internal helpers (castSlice, stringToArray) are real or stubbed, decide and document', () => {
      expect(upperFirst('fred')).toBe('Fred')
      expect(upperFirst('𐐨abc')).toBe('𐐀abc')
    })

    it('asserts the full output string, so tail truncation / duplication is caught', () => {
      expect(upperFirst('fREDtail')).toBe('FREDtail')
    })

    it('asserts that characters after index 0 are NOT uppercased', () => {
      expect(upperFirst('aBcD')).toBe('ABcD')
    })

    it('upperFirst: result length equals input length for BMP strings', () => {
      for (const value of ['', 'a', 'FRED', 'äpfel', 'ö', 'å', '123', '!tail']) {
        expect(upperFirst(value)).toHaveLength(value.length)
      }
    })
  })

  describe('mutation and isolation', () => {
    it('does not alter the original string value', () => {
      const input = 'fRED'
      expect(upperFirst(input)).toBe('FRED')
      expect(input).toBe('fRED')
    })

    it('returns the same result for repeated calls with the same input', () => {
      expect(upperFirst('fred')).toBe('Fred')
      expect(upperFirst('fred')).toBe('Fred')
    })

    it('does not retain state between calls with different inputs', () => {
      expect(upperFirst('fred')).toBe('Fred')
      expect(upperFirst('FRED')).toBe('FRED')
      expect(upperFirst('fred')).toBe('Fred')
    })

    it('is idempotent when applied to an already converted string', () => {
      expect(upperFirst(upperFirst('fred'))).toBe('Fred')
    })
  })

  describe('edge cases', () => {
    it('returns "" for null and undefined (verify)', () => {
      expect(upperFirst(null)).toBe('')
      expect(upperFirst(undefined)).toBe('')
    })

    it('currently throws TypeError for numeric input 123', () => {
      expect(() => upperFirst(123)).toThrow(TypeError)
    })

    it('currently throws TypeError for plain-object input', () => {
      expect(() => upperFirst({})).toThrow(TypeError)
    })

    it('currently uppercases the first element of a one-item array', () => {
      expect(upperFirst(['fred'])).toBe('FRED')
    })

    it('currently returns an empty string for false boolean input', () => {
      expect(upperFirst(false)).toBe('')
    })

    it('currently throws TypeError for true boolean input', () => {
      expect(() => upperFirst(true)).toThrow(TypeError)
    })

    it('currently invokes custom toString and then throws TypeError', () => {
      let toStringCalls = 0
      const input = {
        toString() {
          toStringCalls += 1
          return 'fred'
        },
      }

      expect(() => upperFirst(input)).toThrow(TypeError)
      expect(toStringCalls).toBe(1)
    })

    it.each([
      ['null', null],
      ['NaN', NaN],
      ['negative zero', -0],
      ['zero', 0],
      ['false', false],
    ])('currently returns an empty string for falsy non-string input %s', (_label, input) => {
      expect(upperFirst(input)).toBe('')
    })

    it.each([
      ['positive infinity', Infinity],
      ['negative infinity', -Infinity],
      ['negative one', -1],
      ['one', 1],
      ['maximum safe integer', Number.MAX_SAFE_INTEGER],
      ['very large number', Number.MAX_VALUE],
      ['very small number', Number.MIN_VALUE],
      ['true', true],
      ['plain object', {}],
      ['array-like object', { 0: 'f', length: 1 }],
      ['symbol', Symbol('x')],
      ['bigint', 1n],
    ])('currently throws TypeError for truthy non-string input %s', (_label, input) => {
      expect(() => upperFirst(input)).toThrow(TypeError)
    })

    it('currently uppercases the first array element without changing the array', () => {
      const input = ['fred']
      expect(upperFirst(input)).toBe('FRED')
      expect(input).toEqual(['fred'])
    })

    it('currently drops the separator when uppercasing a mixed-type array', () => {
      expect(upperFirst(['fred', 1])).toBe('FRED1')
    })

    it('currently joins duplicate array elements after uppercasing the first', () => {
      expect(upperFirst(['a', 'a', 'b'])).toBe('Aa,b')
    })

    it.each([
      ['sparse array', Array(2)],
      ['nested array', [['fred']]],
    ])('currently throws TypeError for a %s', (_label, input) => {
      expect(() => upperFirst(input)).toThrow(TypeError)
    })

    it('currently accepts a String object and leaves it unchanged', () => {
      const input = new String('fred')
      expect(upperFirst(input)).toBe('Fred')
      expect(input.valueOf()).toBe('fred')
    })
  })
})

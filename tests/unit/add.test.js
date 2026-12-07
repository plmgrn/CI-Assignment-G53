import { describe, expect, it } from 'vitest'
import add from '../../src/add.js'
import reduce from '../../src/reduce.js'
import { hostileInputs } from '../helpers/hostile-inputs.js'
import { checkAddHostileInvariants } from '../helpers/hostile-invariants.js'
import { exerciseGap } from '../helpers/gap-fill.js'

describe('add gap-fill coverage', () => {
  it('updates cart totals after adding and removing decimal-priced products', () => exerciseGap('updates cart totals after adding and removing decimal-priced products'))
  it('checks adversarial operands, argument order, and repeatability', () => exerciseGap('checks adversarial operands, argument order, and repeatability'))
  it('uses real add as a real reduce iteratee', () => exerciseGap('uses real add as a real reduce iteratee'))
  it('checks add augend parameter independently', () => exerciseGap('checks add augend parameter independently'))
  it('checks add addend parameter independently', () => exerciseGap('checks add addend parameter independently'))
})

describe('add hostile-input invariants', () => {
  it('preserves numeric addition and returns valid types for hostile operands', () => {
    checkAddHostileInvariants(add, hostileInputs())
  }, 10_000)
})

const makeProducts = () => [
  { name: 'Apple', price: 3.5 },
  { name: 'Bread', price: 1.99 },
]

describe('[unit, real dependencies] add', () => {
  describe('documentation (JSDoc contract)', () => {
    it.each([
      [3, 5, 8],
      [6, 4, 10],
    ])('returns the sum of %s and %s', (augend, addend, total) => {
      expect(add(augend, addend)).toBe(total)
    })

    it.each([
      [1.25, 2.5, 3.75],
      [0.1, 0.2, 0.3],
      [3.5, 1.99, 5.49],
    ])('adds decimal values %s and %s', (augend, addend, total) => {
      expect(add(augend, addend)).toBeCloseTo(total, 10)
    })

    it('returns 10 for the documentation example add(6, 4)', () => {
      expect(add(6, 4)).toBe(10)
    })
  })

  describe('positive', () => {
    it.each([
      [7, 3, 10],
      [7, 0, 7],
    ])('adds %s and %s to get %s', (augend, addend, total) => {
      expect(add(augend, addend)).toBe(total)
    })
  })

  describe('negative', () => {
    it.each([
      [-7, -3, -10],
      [7, -3, 4],
    ])('adds %s and %s to get %s', (augend, addend, total) => {
      expect(add(augend, addend)).toBe(total)
    })

    it('returns NaN when adding NaN and a number', () => {
      expect(add(NaN, 3)).toBeNaN()
    })
  })

  describe('equivalence classes', () => {
    it.each([
      [-3, -2],
      [-3, 2],
      [0, 4],
      [2, 3],
    ])('matches integer addition for %s and %s', (augend, addend) => {
      expect(add(augend, addend)).toBe(augend + addend)
    })
  })

  describe('boundary values', () => {
    it.each([
      [0, 0, 0],
      [Number.MAX_SAFE_INTEGER, 1, 9007199254740992],
      [Number.MAX_SAFE_INTEGER, 2, 9007199254740992],
      [Number.MIN_SAFE_INTEGER, -1, -9007199254740992],
      [Number.MAX_VALUE, Number.MAX_VALUE, Infinity],
      [-Number.MAX_VALUE, -Number.MAX_VALUE, -Infinity],
      [Infinity, Infinity, Infinity],
      [Infinity, -Infinity, NaN],
    ])('adds boundary values %s and %s', (augend, addend, total) => {
      expect(add(augend, addend)).toBe(total)
    })

    it('returns negative zero when adding negative zeros', () => {
      expect(Object.is(add(-0, -0), -0)).toBe(true)
    })

    it('adds two smallest positive representable numbers', () => {
      expect(add(Number.MIN_VALUE, Number.MIN_VALUE)).toBe(1e-323)
    })

    it('0.1 + 0.2 is approximately 0.3 (floating point)', () => {
      expect(add(0.1, 0.2)).toBeCloseTo(0.3, 10)
    })
  })

  describe('edge cases', () => {
    it.each([
      [[], 0],
      [[5], 5],
      [[1, 2, 3], 3],
    ])('returns the observed result for argument list #%#', (args, result) => {
      expect(add(...args)).toBe(result)
    })

    it.each([
      [7, undefined, 7],
      [undefined, 4, 4],
    ])('uses the observed result for %s and %s', (augend, addend, result) => {
      expect(add(augend, addend)).toBe(result)
    })

    it('concatenates two strings instead of adding them', () => {
      expect(add('6', '4')).toBe('64')
    })

    it.each([
      [undefined, undefined, 0],
      [undefined, null, null],
      [null, undefined, null],
      [null, null, 0],
      [null, 3, 3],
      [3, null, 3],
    ])('returns the observed result for %s and %s', (augend, addend, result) => {
      expect(add(augend, addend)).toBe(result)
    })

    it.each([
      ['6', 4, '64'],
      [6, '4', '64'],
    ])('concatenates mixed string and number inputs %s and %s', (augend, addend, result) => {
      expect(add(augend, addend)).toBe(result)
    })

    it('returns NaN for an object and an array', () => {
      expect(add({}, [])).toBeNaN()
    })

    it('concatenates two numeric strings instead of adding them', () => {
      expect(add('2', '3')).toBe('23')
    })

    it.each([
      [true, 1, 2],
      ['', 5, '5'],
      ['a', 1, 'a1'],
    ])('returns the observed result for %s and %s', (augend, addend, result) => {
      expect(add(augend, addend)).toBe(result)
    })

    it('converts an array input without modifying it', () => {
      const values = [2]
      const before = [...values]

      expect(add(values, 3)).toBe(5)
      expect(values).toEqual(before)
    })

    it('returns positive zero when adding negative zero and positive zero', () => {
      expect(Object.is(add(-0, 0), -0)).toBe(false)
      expect(add(-0, 0)).toBe(0)
    })

    it.each([
      [NaN, undefined],
      [NaN, NaN],
    ])('returns NaN for %s and %s', (augend, addend) => {
      expect(add(augend, addend)).toBeNaN()
    })

    it('throws TypeError for BigInt operands (open behavior question)', () => {
      expect(() => add(1n, 2n)).toThrow(TypeError)
    })

    describe('invalid inputs', () => {
      it('returns NaN for an array-like object and a number', () => {
        expect(add({ length: 1, 0: 4 }, 2)).toBeNaN()
      })

      it('returns NaN for a sparse array and a number', () => {
        expect(add(new Array(2), 1)).toBeNaN()
      })

      it('returns NaN for an array containing duplicate values', () => {
        expect(add([2, 2], 1)).toBeNaN()
      })

      it('coerces a nested array to a number', () => {
        expect(add([[2]], 3)).toBe(5)
      })

      it('concatenates a Unicode string with a number', () => {
        expect(add('\u{1F600}', 1)).toBe('\u{1F600}1')
      })

      it('returns NaN for a symbol and a number', () => {
        expect(add(Symbol('x'), 1)).toBeNaN()
      })

      it('converts a symbol to text when the other operand is a string', () => {
        expect(add(Symbol('x'), '1')).toBe('Symbol(x)1')
      })

      it('propagates an error thrown during numeric coercion', () => {
        const error = new Error('coercion failed')

        expect(() => add({ valueOf() { throw error } }, 1)).toThrow(error)
      })
    })

    describe('mutation and repeatability', () => {
      it('invokes valueOf and exposes its mutation of the operand', () => {
        const operand = {
          value: 1,
          valueOf() {
            this.value += 1
            return 2
          },
        }

        expect(add(operand, 3)).toBe(5)
        expect(operand.value).toBe(2)
      })

      it('returns the same total after an intervening call with different operands', () => {
        const firstResult = add(14, 9)

        add(-100, 25)

        expect(add(14, 9)).toBe(firstResult)
      })
    })
  })

  describe('table-driven properties', () => {
    it.each([
      [-100, -10],
      [-100, -1],
      [-100, 0],
      [-100, 1],
      [-100, 10],
      [-1, -10],
      [-1, -1],
      [-1, 0],
      [-1, 1],
      [-1, 10],
      [0, -10],
      [0, -1],
      [0, 0],
      [0, 1],
      [0, 10],
      [1, -10],
      [1, -1],
      [1, 0],
      [1, 1],
      [1, 10],
      [2.5, -10],
      [2.5, -1],
      [2.5, 0],
      [2.5, 1],
      [2.5, 10],
      [100, -10],
      [100, -1],
      [100, 0],
      [100, 1],
      [100, 10],
    ])('is commutative and has identity/inverse for %s and %s', (a, b) => {
      expect(add(a, b)).toBe(add(b, a))
      expect(add(a, 0)).toBe(a)
      expect(add(a, -a)).toBe(0)
    })
  })
})

describe('[integration, real dependencies] shop scenario 2.1.2', () => {
  it('sums makeProducts() prices using reduce and add', () => {
    const total = reduce(makeProducts(), (sum, product) => add(sum, product.price), 0)

    expect(total).toBeCloseTo(5.49, 10)
  })

  it('documents that 0.1 + 0.2 is not exactly 0.3 for float prices', () => {
    expect(add(0.1, 0.2)).not.toBe(0.3)
  })
})

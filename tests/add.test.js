import { describe, expect, it } from 'vitest'
import add from '../src/add.js'

//TODO: bundle undefined/undocumented behavior tests together

describe('add', () => {
  describe('documentation', () => {
    it('add(6, 4) is 10', () => {
      expect(add(6, 4)).toBe(10)
    })
    it('returns the sum of two numbers', () => {
      //todo add a loop to test multiple valid summing pairs
      expect(add(3, 5)).toBe(8)
    })
    it('adds decimal values', () => {
      //todo add a loop to test multiple valid decimal summing pairs
      expect(add(1.25, 2.5)).toBe(3.75)
    })
    //undefined behavior
    it('behaviour when one argument is undefined', () => {
      expect(add(7, undefined)).toBe(7)
      expect(add(undefined, 4)).toBe(4)
    })
    //undefined behavior
    it('behaviour with two strings: concatenation or numeric sum', () => {
      expect(add('6', '4')).toBe('64')
    })
  })

  describe('positive', () => {
    it('two positive integers', () => {
      expect(add(7, 3)).toBe(10)
    })
    it('two negative numbers', () => {
      expect(add(-7, -3)).toBe(-10)
    })
    it('positive and negative number', () => {
      expect(add(7, -3)).toBe(4)
    })
    it('number plus 0 returns the same number', () => {
      expect(add(7, 0)).toBe(7)
    })
  })

  describe('negative', () => {
    it('NaN with a number gives NaN', () => {
      expect(add(NaN, 3)).toBeNaN()
    })
    //undefined behavior
    it('undefined and null arguments', () => {
      expect(add(undefined, undefined)).toBe(0)
      expect(add(undefined, null)).toBeNull()
      expect(add(null, 3)).toBe(3)
    })
    //undefined behavior
    it('string and number mixed', () => {
      expect(add('6', 4)).toBe('64')
      expect(add(6, '4')).toBe('64')
    })
    //undefined behavior
    it('object / array arguments', () => {
      expect(add({}, [])).toBeNaN()
      expect(add([2], 3)).toBe(5)
    })
  })

  describe('equivalence classes', () => {
    it('all integer pairs behave like integer addition', () => {
      for (const [a, b] of [[-3, -2], [-3, 2], [0, 4], [2, 3]]) {
        expect(add(a, b)).toBe(a + b)
      }
    })
    //undefined behavior
    it('numeric strings behave like numbers or concatenate', () => {
      expect(add('2', '3')).toBe('23')
    })
  })

  describe('boundary values', () => {
    it('0 + 0', () => {
      expect(add(0, 0)).toBe(0)
    })
    it('Number.MAX_SAFE_INTEGER + 1', () => {
      expect(add(Number.MAX_SAFE_INTEGER, 1)).toBe(9007199254740992)
    })
    it('Number.MAX_VALUE + Number.MAX_VALUE gives Infinity', () => {
      expect(add(Number.MAX_VALUE, Number.MAX_VALUE)).toBe(Infinity)
    })
    it('Infinity + -Infinity gives NaN', () => {
      expect(add(Infinity, -Infinity)).toBeNaN()
    })
    it('0.1 + 0.2 uses toBeCloseTo(0.3, 10), not toBe(0.3)', () => {
      expect(add(0.1, 0.2)).toBeCloseTo(0.3, 10)
    })
    //undefined behavior
    it('-0 + 0 sign of zero', () => {
      expect(Object.is(add(-0, 0), -0)).toBe(false)
      expect(add(-0, 0)).toBe(0)
    })
  })

  describe('white box', () => {
    it('branch: both arguments defined', () => {
      expect(add(2, 3)).toBe(5)
    })
    it('branch: only one argument undefined returns the other', () => {
      expect(add(2, undefined)).toBe(2)
      expect(add(undefined, 3)).toBe(3)
    })
    it('branch: both undefined returns default (0)', () => {
      expect(add(undefined, undefined)).toBe(0)
    })
    it('branch: string involved vs number only', () => {
      expect(add('2', 3)).toBe('23')
      expect(add(2, 3)).toBe(5)
    })
  })

  describe('isolation', () => {
    it('toNumber / toString helpers real or stubbed, document the choice', () => {
      // Uses the real conversion helpers through add.
      expect(add(2, 3)).toBe(5)
      expect(add('2', 3)).toBe('23')
    })
  })

  describe('mutation guards', () => {
    it('use asymmetric operands (7 and 3), so + replaced by - or * is caught', () => {
      expect(add(7, 3)).toBe(10)
    })
    it('use operands where a + b differs from a * b and a - b (avoid 2 and 2)', () => {
      expect(add(7, 3)).toBe(10)
      expect(add(7, 3)).not.toBe(21)
      expect(add(7, 3)).not.toBe(4)
    })
    it('assert argument order independence: add(a, b) equals add(b, a)', () => {
      expect(add(7, 3)).toBe(add(3, 7))
    })
  })

  describe('shop scenario 2.1.2', () => {
    it('adds two prices with two decimals, e.g. 3.50 + 1.99 is 5.49 (toBeCloseTo)', () => {
      expect(add(3.5, 1.99)).toBeCloseTo(5.49, 10)
    })
    it('adds many small prices one by one and compares with the expected total', () => {
      const total = [0.1, 0.1, 0.1, 0.1, 0.1, 0.1, 0.1, 0.1, 0.1, 0.1]
        .reduce((sum, price) => add(sum, price), 0)

      expect(total).toBeCloseTo(1, 10)
    })
  })
})

describe('property based', () => {
  it('add: commutative, and add(x, 0) equals x', () => {
    for (const value of [-100, -1, 0, 1, 2.5, 100]) {
      expect(add(value, 0)).toBe(value)
      for (const other of [-10, -1, 0, 1, 10]) {
        expect(add(value, other)).toBe(add(other, value))
      }
    }
  })
})

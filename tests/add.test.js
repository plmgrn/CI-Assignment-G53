import { describe, it } from 'vitest'

describe('add', () => {
  describe('documentation', () => {
    it.todo('add(6, 4) is 10')
    it.todo('returns the sum of two numbers')
    it.todo('adds decimal values')
    it.todo('behaviour when one argument is undefined (verify)')
    it.todo('behaviour with two strings: concatenation or numeric sum (verify)')
  })

  describe('positive', () => {
    it.todo('two positive integers')
    it.todo('two negative numbers')
    it.todo('positive and negative number')
    it.todo('number plus 0 returns the same number')
  })

  describe('negative', () => {
    it.todo('NaN with a number gives NaN')
    it.todo('undefined and null arguments (verify)')
    it.todo('string and number mixed (verify)')
    it.todo('object / array arguments (verify)')
  })

  describe('equivalence classes', () => {
    it.todo('all integer pairs behave like integer addition')
    it.todo('numeric strings behave like numbers or concatenate (verify)')
  })

  describe('boundary values', () => {
    it.todo('0 + 0')
    it.todo('Number.MAX_SAFE_INTEGER + 1')
    it.todo('Number.MAX_VALUE + Number.MAX_VALUE gives Infinity')
    it.todo('Infinity + -Infinity gives NaN')
    it.todo('0.1 + 0.2 uses toBeCloseTo(0.3, 10), not toBe(0.3)')
    it.todo('-0 + 0 sign of zero (verify)')
  })

  describe('white box', () => {
    it.todo('branch: both arguments defined')
    it.todo('branch: only one argument undefined returns the other')
    it.todo('branch: both undefined returns default (0)')
    it.todo('branch: string involved vs number only')
  })

  describe('isolation', () => {
    it.todo('toNumber / toString helpers real or stubbed, document the choice')
  })

  describe('mutation guards', () => {
    it.todo('use asymmetric operands (7 and 3), so + replaced by - or * is caught')
    it.todo('use operands where a + b differs from a * b and a - b (avoid 2 and 2)')
    it.todo('assert argument order independence: add(a, b) equals add(b, a)')
  })

  describe('shop scenario 2.1.2', () => {
    it.todo('adds two prices with two decimals, e.g. 3.50 + 1.99 is 5.49 (toBeCloseTo)')
    it.todo('adds many small prices one by one and compares with the expected total')
  })
})

describe('property based', () => {
  it.todo('add: commutative, and add(x, 0) equals x')
})

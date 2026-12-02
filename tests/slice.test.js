import { describe, it } from 'vitest'

describe('slice', () => {
  describe('documentation', () => {
    it.todo('slice(array, start, end) returns elements from start up to but not including end')
    it.todo('start defaults to 0 and end defaults to array.length (verify)')
    it.todo('does not mutate the input array')
    it.todo('returns [] for null / undefined / empty array')
    it.todo('negative start / end count from the end (verify)')
  })

  describe('positive', () => {
    it.todo('middle section of an array')
    it.todo('full copy when called with only the array')
    it.todo('from start only')
    it.todo('result is a new array, not the same reference')
  })

  describe('negative', () => {
    it.todo('start > end returns []')
    it.todo('start >= length returns []')
    it.todo('NaN / string / undefined for start and end (verify)')
    it.todo('non-array input (string, number, object) (verify)')
  })

  describe('equivalence classes', () => {
    it.todo('all start values >= length give []')
    it.todo('all end values >= length give the same result as end = length')
    it.todo('non-integer start / end are truncated (verify)')
  })

  describe('boundary values', () => {
    it.todo('start = 0, end = 0 gives []')
    it.todo('start = 0, end = 1 gives first element only')
    it.todo('start = length - 1, end = length gives last element only')
    it.todo('start = length gives []')
    it.todo('end = length + 1 is clamped to length')
    it.todo('start = -length and start = -length - 1 (verify)')
    it.todo('start === end gives []')
  })

  describe('white box', () => {
    it.todo('branch: null / empty array')
    it.todo('branch: start undefined and end undefined')
    it.todo('branch: negative start / end normalisation')
    it.todo('branch: length computation (end - start) <= 0')
  })

  describe('isolation', () => {
    it.todo('toInteger dependency real or stubbed, document the choice')
  })

  describe('mutation guards', () => {
    it.todo('assert end is exclusive with an exact expected array')
    it.todo('assert exact length of the result using the formula in the comment below')
    // result length = max(0, min(end, length) - max(start, 0))
  })

  describe('shop scenario 2.1.1 (page size 20, assumption 2.3)', () => {
    it.todo('page 1 of 45 items is slice(items, 0, 20) with 20 items')
    it.todo('page 2 is slice(items, 20, 40) with 20 items')
    it.todo('last page is slice(items, 40, 60) with 5 items')
    it.todo('page beyond the last page gives []')
    it.todo('custom page size (10, 50) uses (page - 1) * size as start')
  })
})

describe('property based', () => {
  it.todo('slice: result length equals max(0, min(end, length) - max(start, 0))')
})

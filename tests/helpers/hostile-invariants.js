import { expect } from 'vitest'
import { hostileInputs, isSubsetOf } from './hostile-inputs.js'

/** Returns a safe, non-negative integer length for arrays and array-like values. */
function inputLength(value) {
  if (value == null) return 0
  try {
    const length = Number(value.length)
    return Number.isSafeInteger(length) && length > 0 ? length : 0
  } catch (error) {
    expect.soft(error).toBeInstanceOf(Error)
    return 0
  }
}

/** Materializes values accessed by numeric index, treating sparse holes as undefined. */
function indexedValues(value, length) {
  return Array.from({ length }, (_, index) => value[index])
}

/** Returns the iteration count expected for a collection or its own enumerable keys. */
function collectionCount(value) {
  if (value == null) return 0
  if (typeof value === 'string') return value.length
  try {
    const length = value.length
    if (typeof length === 'number' && Number.isSafeInteger(length) && length >= 0) {
      return length === 0 ? 0 : length
    }
  } catch (error) {
    expect.soft(error).toBeInstanceOf(Error)
  }
  try {
    return Object.keys(value).length
  } catch (error) {
    expect.soft(error).toBeInstanceOf(Error)
    return 0
  }
}

/** Calls a utility and verifies that any thrown value is an Error instance. */
function runOrCheckError(operation) {
  try {
    return { returned: true, value: operation() }
  } catch (error) {
    expect.soft(error).toBeInstanceOf(Error)
    return { returned: false }
  }
}

/** Checks filter output invariants for every hostile input row. */
export function checkFilterHostileInvariants(filter, inputs = hostileInputs()) {
  for (const input of inputs) {
    const length = inputLength(input)
    const source = indexedValues(input, length)
    const calls = []
    const before = Array.isArray(input) ? input.slice() : undefined
    const outcome = runOrCheckError(() => filter(input, (value, index, array) => {
      calls.push([value, index, array])
      return true
    }))
    if (!outcome.returned) continue

    const result = outcome.value
    expect.soft(Array.isArray(result)).toBe(true)
    if (!Array.isArray(result)) continue
    expect.soft(result.length).toBeLessThanOrEqual(length)
    expect.soft(isSubsetOf(result, source)).toBe(true)
    if (!source.some(Array.isArray)) {
      expect.soft(result.some(Array.isArray)).toBe(false)
    }
    expect.soft(calls.length).toBeLessThanOrEqual(length)
    if (before) expect.soft(input).toStrictEqual(before)
  }
}

/** Checks chunk group shape, order, size, padding, count, and input preservation. */
export function checkChunkHostileInvariants(chunk, inputs = hostileInputs()) {
  const size = 2
  for (const input of inputs) {
    const length = inputLength(input)
    const source = indexedValues(input, length)
    const before = Array.isArray(input) ? input.slice() : undefined
    const outcome = runOrCheckError(() => chunk(input, size))
    if (!outcome.returned) continue

    const result = outcome.value
    expect.soft(Array.isArray(result)).toBe(true)
    if (!Array.isArray(result)) continue
    expect.soft(result.length).toBe(Math.ceil(length / size))
    const flattened = []
    for (const group of result) {
      expect.soft(Array.isArray(group)).toBe(true)
      if (!Array.isArray(group)) {
        flattened.push(group)
        continue
      }
      expect.soft(group.length).toBeLessThanOrEqual(Math.max(1, size))
      if (!source.includes(undefined)) {
        expect.soft(group.includes(undefined)).toBe(false)
      }
      flattened.push(...group)
    }
    expect.soft(isSubsetOf(flattened, source)).toBe(true)
    expect.soft(flattened).toStrictEqual(source)
    if (before) expect.soft(input).toStrictEqual(before)
  }
}

/** Checks slice bounds, result membership, length, and input preservation. */
export function checkSliceHostileInvariants(slice, inputs = hostileInputs()) {
  const start = 0
  const end = 2
  for (const input of inputs) {
    const length = inputLength(input)
    const source = indexedValues(input, length)
    const before = Array.isArray(input) ? input.slice() : undefined
    const outcome = runOrCheckError(() => slice(input, start, end))
    if (!outcome.returned) continue

    const result = outcome.value
    expect.soft(Array.isArray(result)).toBe(true)
    if (!Array.isArray(result)) continue
    expect.soft(result.length).toBeLessThanOrEqual(length)
    expect.soft(isSubsetOf(result, source)).toBe(true)
    expect.soft(result.length).toBe(Math.max(0, Math.min(end, length) - start))
    if (before) expect.soft(input).toStrictEqual(before)
  }
}

/** Checks seeded and unseeded reduction call counts and accumulator threading. */
export function checkReduceHostileInvariants(reduce, inputs = hostileInputs()) {
  for (let inputIndex = 0; inputIndex < inputs.length; inputIndex++) {
    const input = inputs[inputIndex]
    const length = collectionCount(input)
    const accumulator = { step: 0 }
    const received = []
    const expected = []
    let previous = accumulator
    const outcome = runOrCheckError(() => reduce(input, (current) => {
      received.push(current)
      expected.push(previous)
      previous = { step: previous.step + 1 }
      return previous
    }, accumulator))
    if (!outcome.returned) continue
    expect.soft(received.length, `hostile input row ${inputIndex}`).toBe(length)
    expect.soft(outcome.value).toBe(previous)
    for (let index = 0; index < received.length; index++) {
      expect.soft(received[index]).toBe(expected[index])
    }

    if (length > 0) {
      let unseededCalls = 0
      const unseeded = runOrCheckError(() => reduce(input, (current) => {
        unseededCalls += 1
        return current
      }))
      if (unseeded.returned) expect.soft(unseededCalls).toBe(length - 1)
    }
  }

  for (const input of [null, undefined, []]) {
    const accumulator = { unchanged: true }
    let calls = 0
    const outcome = runOrCheckError(() => reduce(input, () => {
      calls += 1
      return null
    }, accumulator))
    if (!outcome.returned) continue
    expect.soft(outcome.value).toBe(accumulator)
    expect.soft(calls).toBe(0)
  }
}

/** Checks clamping range and unchanged in-range values for finite numeric inputs. */
export function checkClampHostileInvariants(clamp, inputs = hostileInputs()) {
  for (const input of inputs) {
    const outcome = runOrCheckError(() => clamp(input, -10, 10))
    if (!outcome.returned) continue
    expect.soft(typeof outcome.value).toBe('number')
    if (typeof input === 'number' && Number.isFinite(input)) {
      expect.soft(outcome.value).toBeGreaterThanOrEqual(-10)
      expect.soft(outcome.value).toBeLessThanOrEqual(10)
      if (input >= -10 && input <= 10) expect.soft(outcome.value).toBe(input)
    }
  }
}

/** Checks addition values, commutativity, and valid result or error types. */
export function checkAddHostileInvariants(add, inputs = hostileInputs()) {
  const finiteNumbers = inputs.filter(
    (input) => typeof input === 'number' && Number.isFinite(input),
  )
  for (const augend of finiteNumbers) {
    for (const addend of finiteNumbers) {
      expect.soft(add(augend, addend)).toBe(augend + addend)
      expect.soft(add(augend, addend)).toBe(add(addend, augend))
    }
  }
  for (const input of inputs) {
    const outcome = runOrCheckError(() => add(input, 1))
    if (outcome.returned) {
      expect.soft(['number', 'string']).toContain(typeof outcome.value)
    }
  }
}

/** Checks numeric return types, Error throws, and idempotence for hostile values. */
export function checkToNumberHostileInvariants(toNumber, inputs = hostileInputs()) {
  for (const input of inputs) {
    const outcome = runOrCheckError(() => toNumber(input))
    if (!outcome.returned) continue
    expect.soft(typeof outcome.value).toBe('number')
    const second = runOrCheckError(() => toNumber(outcome.value))
    if (second.returned) expect.soft(Object.is(second.value, outcome.value)).toBe(true)
  }
}

/** Checks boolean results, collection emptiness, and non-mutation for hostile values. */
export function checkIsEmptyHostileInvariants(isEmpty, inputs = hostileInputs()) {
  for (const input of inputs) {
    const before = Array.isArray(input) ? input.slice() : undefined
    const mapEntries = input instanceof Map ? [...input] : undefined
    const setEntries = input instanceof Set ? [...input] : undefined
    const outcome = runOrCheckError(() => isEmpty(input))
    if (!outcome.returned) continue
    expect.soft(typeof outcome.value).toBe('boolean')
    if (Array.isArray(input) || typeof input === 'string') {
      expect.soft(outcome.value).toBe(input.length === 0)
    }
    if (input instanceof Map || input instanceof Set) {
      expect.soft(outcome.value).toBe(input.size === 0)
    }
    if (before) expect.soft(input).toStrictEqual(before)
    if (mapEntries) expect.soft([...input]).toStrictEqual(mapEntries)
    if (setEntries) expect.soft([...input]).toStrictEqual(setEntries)
  }
}

/** Checks string results and preservation of the input tail for hostile values. */
export function checkUpperFirstHostileInvariants(upperFirst, inputs = hostileInputs()) {
  for (const input of inputs) {
    const outcome = runOrCheckError(() => upperFirst(input))
    if (!outcome.returned) continue
    expect.soft(typeof outcome.value).toBe('string')
    if (typeof input === 'string') {
      const firstCharacter = input[0]
      const prefixLength = upperFirst(firstCharacter).length
      expect.soft(outcome.value.slice(prefixLength)).toBe(input.slice(1))
    }
  }
}

/** Checks default-value reference handling and preservation of resolved get values. */
export function checkGetHostileInvariants(get, inputs = hostileInputs()) {
  const defaultValue = { default: true }
  expect.soft(get({}, 'missing.path', defaultValue)).toBe(defaultValue)
  for (const value of inputs) {
    const outcome = runOrCheckError(() => get({ value }, 'value', defaultValue))
    if (!outcome.returned) continue
    if (value === undefined) {
      expect.soft(outcome.value).toBe(defaultValue)
    } else {
      expect.soft(outcome.value).toBe(value)
    }
  }
}

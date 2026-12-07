/** Returns the shared primitive hostile-input cases. */
export function primitiveInputs() {
  return [
    undefined,
    null,
    false,
    true,
    0,
    -0,
    1,
    -1,
    NaN,
    Infinity,
    -Infinity,
    1.5,
    1e6,
    1n,
    Symbol('x'),
    '',
    ' ',
    'x',
    '123456789012345678901234567890',
    '😀e\u0301',
    'אבג',
  ]
}

/** Returns boxed primitive values for coercion and classification tests. */
export function wrapperInputs() {
  return [
    new Number(1),
    new String('x'),
    new Boolean(false),
    Object(1n),
    Object(Symbol('x')),
  ]
}

/** Returns object, collection, accessor, proxy, and sparse-array cases. */
export function objectInputs() {
  const nullPrototype = Object.create(null)
  const instance = new (class Example {
    constructor() {
      this.value = 1
    }
  })()
  const circular = {}
  circular.self = circular
  const shared = { value: 1 }
  const sideEffect = { reads: 0 }
  Object.defineProperty(sideEffect, 'value', {
    get() {
      sideEffect.reads += 1
      return sideEffect.reads
    },
  })
  const throwingGetter = {}
  Object.defineProperty(throwingGetter, 'value', {
    get() {
      throw new Error('getter')
    },
  })
  const throwingCoercion = {
    valueOf() {
      throw new Error('valueOf')
    },
    toString() {
      throw new Error('toString')
    },
  }
  const throwingProxy = new Proxy({}, {
    get() {
      throw new Error('proxy get')
    },
    ownKeys() {
      throw new Error('proxy ownKeys')
    },
  })
  function* generator() {
    yield 1
  }
  const sparse = Array(3)
  const circularArray = []
  circularArray.push(circularArray)
  const sharedArrayValue = { value: 1 }
  /** Returns an arguments object containing the supplied values. */
  function argumentsValue() {
    return arguments
  }
  /** Yields one value for iterator input cases. */
  return [
    [],
    [1],
    sparse,
    circularArray,
    [sharedArrayValue, sharedArrayValue],
    [[[[1]]]],
    Object.freeze([1]),
    Object.seal([1]),
    { length: 0 },
    { length: -0 },
    { length: -1 },
    { length: NaN },
    { length: '2', 0: 'a', 1: 'b' },
    nullPrototype,
    instance,
    new Date(0),
    /x/,
    new Map(),
    new Set(),
    new WeakMap(),
    new Uint8Array([1]),
    new ArrayBuffer(1),
    argumentsValue(1),
    () => 1,
    generator,
    generator(),
    Promise.resolve(1),
    throwingProxy,
    throwingGetter,
    sideEffect,
    throwingCoercion,
    Object.seal({ value: 1 }),
    circular,
    { shared, other: shared },
    { nested: { deeper: { value: 1 } } },
  ]
}

/** Returns the combined primitive, wrapper, and object hostile-input matrix. */
export function hostileInputs() {
  return [...primitiveInputs(), ...wrapperInputs(), ...objectInputs()]
}

/** Returns true when every item of result is strictly equal to some item of source. */
export const isSubsetOf = (result, source) =>
  result.every((item) => source.some((candidate) => Object.is(candidate, item)))

/** Captures whether an operation returns or throws, without leaking the thrown value. */
export function observe(operation) {
  try {
    const value = operation()
    return {
      kind: 'return',
      type: Array.isArray(value) ? 'array' : typeof value,
      length: Array.isArray(value) ? value.length : undefined,
    }
  } catch (error) {
    return { kind: 'throw', type: error instanceof Error ? error.name : typeof error }
  }
}

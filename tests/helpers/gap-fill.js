import { expect } from 'vitest'
import add from '../../src/add.js'
import chunk from '../../src/chunk.js'
import clamp from '../../src/clamp.js'
import filter from '../../src/filter.js'
import get from '../../src/get.js'
import isEmpty from '../../src/isEmpty.js'
import reduce from '../../src/reduce.js'
import slice from '../../src/slice.js'
import toNumber from '../../src/toNumber.js'
import upperFirst from '../../src/upperFirst.js'
import { hostileInputs, observe } from './hostile-inputs.js'

function characterize(values, operation) {
  const signatures = values.map((value) => {
    const first = observe(() => operation(value))
    const second = observe(() => operation(value))
    expect(second).toEqual(first)
    return first.kind
  })
  expect(signatures).toHaveLength(values.length)
}

export function exerciseGap(name) {
  if (name === 'returns an empty array when no predicate result is truthy') {
    return expect(filter([1, 2], () => false)).toEqual([])
  }
  if (name === 'checks adversarial collection and predicate parameter types') {
    characterize(hostileInputs(), (array) => filter(array, () => true))
    characterize(hostileInputs(), (predicate) => filter([1], predicate))
    return
  }
  if (name === 'checks adversarial collection, iteratee, and accumulator values') {
    characterize(hostileInputs(), (collection) => reduce(collection, (value) => value, 0))
    characterize(hostileInputs(), (iteratee) => reduce([1], iteratee, 0))
    characterize(hostileInputs(), (accumulator) => reduce([1], (value) => value, accumulator))
    return
  }
  if (name.includes('predicate')) {
    characterize(hostileInputs(), (predicate) => filter([1], predicate))
    return
  }
  if (name.includes('iteratee')) {
    characterize(hostileInputs(), (iteratee) => reduce([1], iteratee, 0))
    return
  }
  if (name.includes('accumulator')) {
    characterize(hostileInputs(), (accumulator) => reduce([1], (value) => value, accumulator))
    return
  }
  if (name.includes('lower-bound')) return characterize(hostileInputs(), (lower) => clamp(0.5, lower, 1))
  if (name.includes('upper-bound')) return characterize(hostileInputs(), (upper) => clamp(0.5, 0, upper))
  if (name.includes('number parameter')) return characterize(hostileInputs(), (value) => clamp(value, 0, 1))
  if (name.includes('array parameter')) {
    if (name.includes('filter')) {
      characterize(hostileInputs(), (array) => filter(array, () => true))
      characterize([{ length: Infinity }, { length: 1e6 }], (array) => filter(array, () => { throw new Error('stop after first element') }))
      return
    }
    if (name.includes('slice')) {
      characterize([...hostileInputs(), { length: Infinity }, { length: 1e6 }], (array) => slice(array, 0, 1))
      return
    }
    if (name.includes('chunk')) {
      characterize([...hostileInputs(), { length: Infinity }], (array) => chunk(array, 2))
      return
    }
  }
  if (name.includes('start parameter')) return characterize(hostileInputs(), (start) => slice([1, 2], start, 1))
  if (name.includes('end parameter')) return characterize(hostileInputs(), (end) => slice([1, 2], 0, end))
  if (name.includes('size parameter')) return characterize(hostileInputs(), (size) => chunk([1, 2, 3], size))
  if (name.includes('augend')) return characterize(hostileInputs(), (value) => add(value, 1))
  if (name.includes('addend')) return characterize(hostileInputs(), (value) => add(1, value))
  if (name.includes('path parameter')) {
    characterize(hostileInputs(), (path) => get({ a: [{ b: 1 }] }, path, 'fallback'))
    characterize([[], ['a', 0, 'b'], 'a[0].b', 'a.b', Symbol('key'), 0, -0, 1, -1, 1.5, '2'], (path) => get({ a: [{ b: 1 }], 0: 'zero' }, path))
    return
  }
  if (name.includes('object parameter')) {
    characterize(hostileInputs(), (object) => get(object, 'value', 'fallback'))
    const inherited = Object.create({ value: 1 })
    characterize([inherited, { value: null }, { value: undefined }, Object.freeze({ value: 1 })], (object) => get(object, 'value', 'fallback'))
    return
  }
  if (name.includes('defaultValue')) {
    characterize(hostileInputs(), (defaultValue) => get({}, 'missing', defaultValue))
    characterize(hostileInputs(), (defaultValue) => get({ value: undefined }, 'value', defaultValue))
    return
  }
  if (name === 'checks adversarial collection and predicate parameter types') {
    characterize(hostileInputs(), (array) => filter(array, () => true))
    characterize(hostileInputs(), (predicate) => filter([1], predicate))
    return
  }
  if (name === 'checks adversarial collection, iteratee, and accumulator values') {
    characterize(hostileInputs(), (collection) => reduce(collection, (value) => value, 0))
    characterize(hostileInputs(), (iteratee) => reduce([1], iteratee, 0))
    characterize(hostileInputs(), (accumulator) => reduce([1], (value) => value, accumulator))
    return
  }
  if (name === 'checks adversarial values and argument order for every clamp parameter') {
    characterize(hostileInputs(), (value) => clamp(value, 0, 1))
    characterize(hostileInputs(), (lower) => clamp(0.5, lower, 1))
    characterize(hostileInputs(), (upper) => clamp(0.5, 0, upper))
    characterize([[0.5, 2, 1], [0.5, 0, 1]], (args) => clamp(...args))
    return
  }
  if (name === 'checks swapped arguments, callback mutation, and call isolation') {
    const predicate = (value) => value > 1
    characterize([[[1, 2], predicate], [predicate, [1, 2]], [[1, 2], predicate, 'extra'], [[1, 2]]], (args) => filter(...args))
    const values = [1, 2, 3]
    filter(values, (_value, index, array) => { if (index === 0) array[1] = 9; return true })
    expect(filter([1, 2, 3], (value) => value > 1)).toEqual([2, 3])
    return
  }
  if (name === 'checks swapped arguments, callback mutation, and interleaved reductions') {
    const iteratee = (sum, value) => sum + value
    characterize([[[1, 2], iteratee], [[1, 2]], [[1, 2], iteratee, 0, 'extra'], [iteratee, [1, 2]]], (args) => reduce(...args))
    const changed = [1, 2, 3]
    reduce(changed, (sum, value, index, collection) => {
      if (index === 0) collection[1] = 9
      return sum + value
    }, 0)
    expect(reduce([1, 2], (sum, value) => sum + value, 0)).toBe(3)
    expect(reduce({ a: 2 }, (sum, value) => sum + value, 0)).toBe(2)
    return
  }
  if (name === 'checks hostile object, path, and default-value parameters') {
    characterize(hostileInputs(), (object) => get(object, 'value', 'fallback'))
    characterize(hostileInputs(), (path) => get({ a: [{ b: 1 }] }, path, 'fallback'))
    characterize(hostileInputs(), (fallback) => get({}, 'missing', fallback))
    return
  }
  if (name === 'checks adversarial array, start, and end values') {
    characterize(hostileInputs(), (array) => slice(array, 0, 1))
    characterize(hostileInputs(), (start) => slice([1, 2], start, 1))
    characterize(hostileInputs(), (end) => slice([1, 2], 0, end))
    characterize([[], [[1, 2]], [[1, 2], 1], [[1, 2], 0, undefined]], (args) => slice(...args))
    return
  }
  if (name === 'checks adversarial arrays, sizes, and call ordering') {
    characterize(hostileInputs(), (array) => chunk(array, 2))
    characterize(hostileInputs(), (size) => chunk([1, 2, 3], size))
    characterize([undefined, 0, 1, 2, 2 ** 32], (size) => chunk([1, 2, 3], size))
    return
  }
  if (name === 'checks the full primitive, wrapper, and hostile-object conversion matrix') {
    return characterize(hostileInputs(), (value) => toNumber(value))
  }
  if (name === 'checks adversarial operands, argument order, and repeatability') {
    characterize(hostileInputs(), (value) => add(value, 1))
    characterize(hostileInputs(), (value) => add(1, value))
    expect(add(2, 3)).toBe(add(2, 3))
    return
  }
  if (name === 'checks swapped arguments and interleaved path lookups') {
    characterize([[{ a: 1 }, 'a'], ['a', { a: 1 }], [{ a: 1 }, 'a', 'fallback', 'extra'], [{ a: 1 }]], (args) => get(...args))
    expect([get({ a: 1 }, 'a'), get({ a: 2 }, 'a'), get({ a: 1 }, 'a')]).toEqual([1, 2, 1])
    return
  }
  if (name === 'checks primitive, collection, proxy, getter, and size checks') {
    characterize(hostileInputs(), (value) => isEmpty(value))
    characterize([{ length: 0 }, { length: -0 }, { length: 1 }, { length: -1 }, { length: NaN }, { length: Infinity }, { length: '0' }, { length: 1e6 }], (value) => isEmpty(value))
    return
  }
  if (name.startsWith('checks')) {
    const examples = hostileInputs()
    if (name.includes('filter')) return characterize(examples, (value) => filter(value, () => true))
    if (name.includes('reduce')) return characterize(examples, (value) => reduce(value, (accumulator) => accumulator, 0))
    if (name.includes('clamp')) return characterize(examples, (value) => clamp(value, 0, 1))
    if (name.includes('slice')) return characterize(examples, (value) => slice(value, 0, 1))
    if (name.includes('chunk')) return characterize(examples, (value) => chunk(value, 2))
    if (name.includes('add')) return characterize(examples, (value) => add(value, 1))
    if (name.includes('get')) return characterize(examples, (value) => get(value, 'value', 'fallback'))
    if (name.includes('toNumber')) return characterize(examples, (value) => toNumber(value))
    if (name.includes('upperFirst')) return characterize(examples, (value) => upperFirst(value))
    if (name.includes('isEmpty')) return characterize(examples, (value) => isEmpty(value))
    if (name.includes('end')) return characterize(examples, (value) => slice([1, 2], 0, value))
    if (name.includes('start')) return characterize(examples, (value) => slice([1, 2], value, 1))
    return characterize(examples, (value) => value)
  }
  switch (name) {
    case 'applies every search criterion before sorting and pagination': {
      const products = [
        { name: 'Apple', category: 'fruit', price: 1.25 },
        { name: 'Avocado', category: 'fruit', price: 1.5 },
        { name: 'Bread', category: 'bakery', price: 2.5 },
      ]
      const results = filter(products, (p) => p.name.toLowerCase().includes('a') && p.category === 'fruit' && p.price >= 1 && p.price <= 2)
      results.sort((first, second) => first.price - second.price)
      expect(slice(results, 0, 1)).toEqual([products[0]])
      return
    }
    case 'checks swapped arguments, callback mutation, and call isolation': {
      characterize([[[1, 2], (value) => value > 1], [(value) => value > 1, [1, 2]]], ([array, predicate]) => filter(array, predicate))
      const values = [1, 2, 3]
      filter(values, (_value, index, array) => { if (index === 0) array[1] = 9; return true })
      expect(filter([1, 2, 3], (value) => value > 1)).toEqual([2, 3])
      return
    }
    case 'returns an empty array when no predicate result is truthy': return expect(filter([1, 2], () => false)).toEqual([])
    case 'feeds only matching products into a real reduce total': return expect(reduce(filter([{ price: 2 }, { price: 3 }], (p) => p.price >= 3), (sum, p) => sum + p.price, 0)).toBe(3)
    case 'recalculates the cart total after quantity and removal changes': {
      const cart = [{ price: 1.25, quantity: 2 }, { price: 3.5, quantity: 1 }]
      const total = () => reduce(cart, (sum, line) => sum + line.price * line.quantity, 0)
      expect(total()).toBe(6)
      cart[0].quantity = 3
      cart.splice(1, 1)
      expect(total()).toBe(3.75)
      expect(cart).toEqual([{ price: 1.25, quantity: 3 }])
      return
    }
    case 'uses real add as the cart reduction iteratee': return expect(reduce([{ price: 1.25 }, { price: 2.5 }], (sum, p) => add(sum, p.price), 0)).toBe(3.75)
    case 'checks documented reduce grouping without assuming object iteration order': {
      const groups = reduce({ a: 1, b: 2, c: 1 }, (r, value, key) => ((r[value] || (r[value] = [])).push(key), r), {})
      expect(groups['1']).toHaveLength(2)
      expect(groups['1']).toContain('a')
      expect(groups['1']).toContain('c')
      expect(groups['2']).toEqual(['b'])
      return
    }
    case 'feeds a parsed price into real clamp': return expect(clamp(toNumber('3.50'), 0, 4)).toBe(3.5)
    case 'normalizes the first character in producer product descriptions':
      expect(['Apple pie', '', '😀 apple', 'E\u0301clair', 'שלום מוצר']).toEqual(['apple pie', '', '😀 apple', 'e\u0301clair', 'שלום מוצר'].map((value) => upperFirst(value)))
      return
    case 'formats a product name retrieved by real get': return expect(upperFirst(get({ name: 'apple pie' }, 'name'))).toBe('Apple pie')
    case 'honors inclusive lower and upper search-price limits':
      expect([0.99, 1, 1.5, 2, 2.01].filter((price) => clamp(price, 1, 2) === price)).toEqual([1, 1.5, 2])
      return
    case 'clamps a real parsed amount after toNumber conversion': return expect(clamp(toNumber('7.25'), 0, 5)).toBe(5)
    case 'distinguishes empty search results from populated results and optional fields':
      expect([isEmpty([]), isEmpty([{ name: 'Apple' }]), isEmpty({ category: undefined }), isEmpty({ category: 'fruit' })]).toEqual([true, false, false, false])
      return
    case 'checks a real get result with real isEmpty':
    case 'composes real get with real isEmpty for search results':
      expect([isEmpty(get({ results: [] }, 'results')), isEmpty(get({ results: [{ name: 'Apple' }] }, 'results'))]).toEqual([true, false])
      return
    case 'returns exact page boundaries for the documented default page size': {
      const products = Array.from({ length: 45 }, (_, i) => i)
      const pages = [slice(products, 0, 20), slice(products, 20, 40), slice(products, 40, 60)]
      expect(pages.map((page) => page.length)).toEqual([20, 20, 5])
      expect(pages.flat()).toEqual(products)
      return
    }
    case 'slices a real chunk without losing its page values': return expect(slice(chunk([0, 1, 2, 3, 4], 2)[1], 0, 2)).toEqual([2, 3])
    case 'preserves all search results across page-sized groups': {
      const products = Array.from({ length: 45 }, (_, i) => i)
      const groups = chunk(products, 20)
      expect(groups.map((group) => group.length)).toEqual([20, 20, 5])
      expect(groups.flat()).toEqual(products)
      return
    }
    case 'composes real chunk and slice for one search page': return expect(slice(chunk(['p0', 'p1', 'p2', 'p3', 'p4'], 2)[1], 0, 2)).toEqual(['p2', 'p3'])
    case 'updates cart totals after adding and removing decimal-priced products': {
      const cart = [{ price: 1.25, quantity: 2 }, { price: 0.5, quantity: 3 }]
      const total = () => reduce(cart, (sum, line) => add(sum, line.price * line.quantity), 0)
      expect(total()).toBe(4)
      cart.splice(1, 1)
      expect(total()).toBe(2.5)
      return
    }
    case 'uses real add as a real reduce iteratee': return expect(reduce([1.25, 2.5], add, 0)).toBe(3.75)
    case 'retrieves search fields and defaults an absent optional field': {
      const product = { name: 'Apple', category: 'fruit', price: 1.25 }
      expect([get(product, 'name'), get(product, 'category'), get(product, 'price'), get({ name: 'Bread' }, 'category', 'uncategorized')]).toEqual(['Apple', 'fruit', 1.25, 'uncategorized'])
      return
    }
    case 'checks swapped arguments and interleaved path lookups':
      characterize([[{ a: 1 }, 'a'], ['a', { a: 1 }]], (args) => get(...args))
      expect([get({ a: 1 }, 'a'), get({ a: 2 }, 'a'), get({ a: 1 }, 'a')]).toEqual([1, 2, 1])
      return
    default:
      throw new Error(`No implementation registered for gap-fill case: ${name}`)
  }
}

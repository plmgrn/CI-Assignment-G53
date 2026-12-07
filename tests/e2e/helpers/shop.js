import add from '../../../src/add.js'
import chunk from '../../../src/chunk.js'
import clamp from '../../../src/clamp.js'
import filter from '../../../src/filter.js'
import get from '../../../src/get.js'
import isEmpty from '../../../src/isEmpty.js'
import reduce from '../../../src/reduce.js'
import slice from '../../../src/slice.js'
import toNumber from '../../../src/toNumber.js'
import upperFirst from '../../../src/upperFirst.js'

/** Filters and paginates catalogue products using the real utility units. */
export function searchProducts(catalogue, criteria, page = 1, pageSize = 20) {
  const minimum = criteria.minimum === undefined ? -Infinity : toNumber(criteria.minimum)
  const maximum = criteria.maximum === undefined ? Infinity : toNumber(criteria.maximum)

  const matches = filter(catalogue, product => {
    const name = get(product, 'name', '') ?? ''
    const category = get(product, 'category', '') ?? ''
    const price = toNumber(get(product, 'price'))
    const matchesText = criteria.query === '' || name.includes(criteria.query)
    const matchesCategory = criteria.category === '' || category === criteria.category
    const hasPriceBounds = criteria.minimum !== undefined || criteria.maximum !== undefined
    const matchesPrice = !hasPriceBounds || clamp(price, minimum, maximum) === price

    return matchesText && matchesCategory && matchesPrice
  })

  matches.sort((left, right) => toNumber(get(left, 'price')) - toNumber(get(right, 'price')))
  const pages = chunk(matches, pageSize)
  const selectedPage = get(pages, page - 1, [])
  const products = slice(selectedPage)

  return { error: false, products, empty: isEmpty(products) }
}

/** Adds, updates, removes, and totals cart lines with the real arithmetic units. */
export function createCart() {
  const lines = []

  return {
    lines,
    add(product, quantity) {
      if (!Number.isInteger(quantity) || quantity <= 0) {
        return { error: true }
      }

      lines.push({ ...product, quantity })
      return { error: false }
    },
    updateQuantity(id, quantity) {
      if (!Number.isInteger(quantity) || quantity <= 0) {
        return { error: true }
      }

      const line = lines.find(item => get(item, 'id') === id)
      if (line === undefined) {
        return { error: true }
      }

      line.quantity = quantity
      return { error: false }
    },
    remove(id) {
      const remaining = filter(lines, item => get(item, 'id') !== id)
      lines.splice(0, lines.length, ...remaining)
    },
    total() {
      return reduce(lines, (total, line) => add(total, get(line, 'price') * get(line, 'quantity')), 0)
    },
  }
}

/** Validates and stores a producer product using the real utility units. */
export function createProducerCatalogue() {
  const products = []

  return {
    products,
    submit(input) {
      const name = get(input, 'name')
      const priceValue = get(input, 'price')
      const producer = get(input, 'producer')
      const price = toNumber(priceValue)

      if (isEmpty(name) || isEmpty(priceValue) || isEmpty(producer) ||
        !Number.isFinite(price) || price < 0 || Math.round(price * 100) !== price * 100) {
        return { error: true }
      }

      const product = {
        name: upperFirst(name),
        price,
        producer,
        category: get(input, 'category', '') ?? '',
        description: get(input, 'description', '') ?? '',
      }
      products.push(product)
      return { error: false, product }
    },
  }
}

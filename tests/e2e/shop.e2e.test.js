import { describe, expect, it } from 'vitest'
import get from '../../src/get.js'
import { createCart, createProducerCatalogue, searchProducts } from './helpers/shop.js'

describe('phase 1 end-to-end scenarios', () => {
  describe('product search and filtering', () => {
    it('[BUG: no matching filter results][BUG: incorrect price clamping][BUG: extra pagination entries] searches, filters, sorts, and displays a matching product', () => {
      const catalogue = [
        { id: 'a', name: 'Apple', category: 'fruit', price: 1.25 },
        { id: 'b', name: 'Bread', category: 'bakery', price: 2.50 },
      ]

      const result = searchProducts(catalogue, {
        query: 'Apple',
        category: 'fruit',
        minimum: 0,
        maximum: 2,
      })

      expect(result.products).toEqual([catalogue[0]])
      expect(result.error).toBe(false)
    })

    it('[BUG: no matching filter results][BUG: extra pagination entries] returns an empty state without an error for a valid search with no matches', () => {
      const result = searchProducts([
        { id: 'a', name: 'Apple', category: 'fruit', price: 1.25 },
        { id: 'b', name: 'Bread', category: 'bakery', price: 2.50 },
      ], {
        query: 'Pear',
        category: 'fruit',
        minimum: 0,
        maximum: 2,
      })

      expect(result).toEqual({ error: false, products: [], empty: true })
    })

    it('[BUG: missing pagination results][BUG: extra pagination entries] uses the default 20-product search page size across the final partial page', () => {
      const catalogue = Array.from({ length: 45 }, (_, id) => ({
        id,
        name: `Product ${id}`,
        category: 'food',
        price: id + 1,
      }))
      const pages = [1, 2, 3].map(page => searchProducts(catalogue, {
        query: '',
        category: '',
      }, page))

      expect(pages.map(result => result.products.length)).toEqual([20, 20, 5])
      expect(pages.flatMap(result => result.products)).toEqual(catalogue)
    })

    it('completes search over empty-cart and malformed-catalogue hostile data', () => {
      const catalogue = [
        null,
        { id: 'a', name: null, category: null, price: 1.25, quantity: -1 },
        { id: 'a', name: 'Apple', price: 1.25, quantity: 1000000 },
      ]
      const criteria = { query: 'Apple', category: 'fruit', minimum: 0, maximum: 2 }
      const first = searchProducts(catalogue, criteria)
      const second = searchProducts(catalogue, criteria)

      expect(first.error).toBe(second.error)
      expect(first.products).toEqual(second.products)
      expect(Array.isArray(first.products)).toBe(true)
    })

    it('[BUG: padded search results] searches exact Unicode text across null, duplicate, and incomplete catalogue records', () => {
      const query = 'e\u0301😀אב'
      const catalogue = [
        null,
        { id: 'duplicate', name: query, category: 'food', price: 1.50 },
        { id: 'duplicate', name: query, category: 'food', price: 1.25 },
        { id: 'missing-name', category: 'food', price: 1 },
        { id: 'composed', name: 'é😀אב', category: 'food', price: 1.10 },
      ]

      const result = searchProducts(catalogue, { query, category: '' })

      expect(result.products).toEqual([catalogue[2], catalogue[1]])
      expect(result.products[0]).toBe(catalogue[2])
      expect(result.products[1]).toBe(catalogue[1])
      expect(result.empty).toBe(false)
    })

    it('[BUG: incorrect price clamping][BUG: extra pagination entries] filters decimal prices inclusively with unrelated hostile fields present', () => {
      const catalogue = [1, 1.25, 2, 2.01].map((price, index) => ({
        id: index,
        name: `Product ${index}`,
        category: 'food',
        price,
        quantity: index === 0 ? -1 : 1000000,
      }))
      const result = searchProducts(catalogue, {
        query: '',
        category: 'food',
        minimum: 1,
        maximum: 2,
      })

      expect(result.products).toEqual(catalogue.slice(0, 3))
    })

    it('[BUG: missing pagination results][BUG: extra pagination entries] paginates all matching products when catalogue records contain hostile fields', () => {
      const catalogue = Array.from({ length: 45 }, (_, id) => ({
        id,
        name: `Product ${id}`,
        category: 'food',
        price: id + 1,
        description: id % 2 === 0 ? null : undefined,
      }))
      const pages = [1, 2, 3].map(page => searchProducts(catalogue, {
        query: 'Product',
        category: 'food',
      }, page))

      expect(pages.map(result => result.products.length)).toEqual([20, 20, 5])
      expect(pages.flatMap(result => result.products)).toEqual(catalogue)
    })

    it('[BUG: reversed price range] rejects a reversed price range before returning search results', () => {
      const result = searchProducts([
        null,
        { id: 'a', name: 'Apple', category: null, price: 1.25, quantity: -1 },
        { id: 'a', name: 'Apple', price: 2.50, quantity: 1000000 },
      ], {
        query: 'Apple',
        category: '',
        minimum: 2,
        maximum: 1,
      })

      expect(result.error).toBe(true)
      expect(result.products).toEqual([])
    })
  })

  describe('adding and updating cart products', () => {
    it('[smoke] adds selected products and displays the exact cart total', () => {
      const cart = createCart()

      expect(cart.add({ id: 'a', price: 1.25 }, 2).error).toBe(false)
      expect(cart.add({ id: 'b', price: 3.50 }, 1).error).toBe(false)
      expect(cart.lines).toEqual([
        { id: 'a', price: 1.25, quantity: 2 },
        { id: 'b', price: 3.50, quantity: 1 },
      ])
      expect(cart.total()).toBe(6)
    })

    it('recalculates cart contents and price after quantity change and removal', () => {
      const cart = createCart()
      cart.add({ id: 'a', price: 1.25 }, 2)
      cart.add({ id: 'b', price: 3.50 }, 1)

      expect(cart.updateQuantity('a', 3).error).toBe(false)
      expect(cart.total()).toBe(7.25)
      cart.remove('b')

      expect(cart.lines).toEqual([{ id: 'a', price: 1.25, quantity: 3 }])
      expect(cart.total()).toBe(3.75)
    })

    it('preserves the empty cart and prior saved values after invalid quantity input', () => {
      const cart = createCart()

      expect(cart.updateQuantity('a', 1).error).toBe(true)
      expect(cart.lines).toEqual([])
      expect(cart.add({ id: 'a', price: 1.25 }, 2).error).toBe(false)
      expect(cart.updateQuantity('a', 0).error).toBe(true)
      expect(cart.lines).toEqual([{ id: 'a', price: 1.25, quantity: 2 }])
    })

    it('totals decimal cart prices with duplicate and incomplete product data', () => {
      const cart = createCart()
      const selections = [
        [{ id: 'a', price: 0.10, description: null }, 3],
        [{ id: 'b', price: 0.20 }, 2],
        [{ id: 'c', price: 1.25, category: null }, 1],
        [{ id: 'a', price: 0.10 }, 2],
      ]

      for (const [product, quantity] of selections) {
        expect(cart.add(product, quantity).error).toBe(false)
      }

      expect(cart.lines).toHaveLength(4)
      expect(cart.total()).toBeCloseTo(2.15, 10)
    })

    it('rejects negative, zero, fractional, null, and missing quantities without replacing saved quantity', () => {
      const cart = createCart()
      cart.add({ id: 'a', price: 1.25 }, 2)

      for (const quantity of [-1, 0, 1.5, null, undefined]) {
        expect(cart.updateQuantity('a', quantity).error).toBe(true)
        expect(cart.lines[0].quantity).toBe(2)
      }
    })

    it('[BUG: duplicate cart entries] merges duplicate cart products and totals their quantities deterministically', () => {
      const cart = createCart()

      expect(cart.add({ id: 'a', price: 1.25 }, 2).error).toBe(false)
      expect(cart.add({ id: 'a', price: 1.25 }, 3).error).toBe(false)

      expect(cart.lines).toEqual([{ id: 'a', price: 1.25, quantity: 5 }])
      expect(cart.total()).toBe(6.25)
      expect(cart.total()).toBe(6.25)
    })

    it('retains a valid large quantity after invalid cart edits', () => {
      const cart = createCart()

      expect(cart.add({ id: 'a', price: 1.25 }, 1_000_000).error).toBe(false)
      expect(cart.total()).toBe(1_250_000)

      for (const quantity of [-1, null]) {
        expect(cart.updateQuantity('a', quantity).error).toBe(true)
        expect(cart.lines[0].quantity).toBe(1_000_000)
      }
    })

    it('adds a valid line after rejecting null price and negative quantity', () => {
      const cart = createCart()
      const catalogue = createProducerCatalogue()
      const invalid = catalogue.submit({
        name: 'Apple',
        price: null,
        producer: 'Farm A',
      })

      expect(invalid.error).toBe(true)
      expect(cart.add({ id: 'a', price: 1.25 }, -1).error).toBe(true)
      expect(cart.lines).toEqual([])
      const valid = catalogue.submit({
        name: 'Apple',
        price: '1.25',
        producer: 'Farm A',
      })
      expect(valid.error).toBe(false)
      expect(cart.add({ id: 'a', ...valid.product }, 2).error).toBe(false)
      expect(cart.total()).toBe(2.5)
    })
  })

  describe('producer adds a product', () => {
    it('[smoke] saves a valid product while optional fields are blank', () => {
      const catalogue = createProducerCatalogue()
      const result = catalogue.submit({
        name: 'apple pie',
        price: '1.25',
        producer: 'Farm A',
      })

      expect(result.error).toBe(false)
      expect(result.product).toEqual({
        name: 'Apple pie',
        price: 1.25,
        producer: 'Farm A',
        category: '',
        description: '',
      })
    })

    it('rejects each missing or empty required product field', () => {
      const catalogue = createProducerCatalogue()
      const invalidProducts = [
        { name: '', price: '1.25', producer: 'Farm A' },
        { name: 'Apple', producer: 'Farm A' },
        { name: 'Apple', price: '1.25', producer: null },
        { name: 'Apple', price: '1.25' },
      ]

      for (const input of invalidProducts) {
        expect(catalogue.submit(input).error).toBe(true)
      }
      expect(catalogue.products).toEqual([])
    })

    it('[BUG: comma-decimal producer price] stores a comma-decimal price with absent optional product fields', () => {
      const catalogue = createProducerCatalogue()
      const result = catalogue.submit({
        name: 'apple pie',
        price: '1,25',
        producer: 'Farm A',
      })

      expect(result.error).toBe(false)
      expect(result.product).toEqual({
        name: 'Apple pie',
        price: 1.25,
        producer: 'Farm A',
        category: '',
        description: '',
      })
    })

    it('rejects invalid required values', () => {
      const catalogue = createProducerCatalogue()
      const invalidProducts = [
        { name: null, price: '1.25', producer: 'Farm A' },
        { name: 'Soup', price: '1.25' },
        { name: 'Soup', price: '-1', producer: 'Farm A' },
        { name: 'Soup', price: '1.234', producer: 'Farm A' },
      ]

      for (const input of invalidProducts) {
        expect(catalogue.submit(input).error).toBe(true)
      }
    })

    it('preserves valid Unicode optional product text', () => {
      const catalogue = createProducerCatalogue()
      const description = 'e\u0301😀אב'
      const result = catalogue.submit({
        name: 'apple soup',
        price: '1.25',
        producer: 'Farm Å',
        category: 'Māori',
        description,
      })

      expect(result.error).toBe(false)
      expect(result.product.category).toBe('Māori')
      expect(result.product.description).toBe(description)
    })

    it('persists an astral-character product name without corruption', () => {
      const catalogue = createProducerCatalogue()
      const result = catalogue.submit({
        name: '😀 soup',
        price: '1.20',
        producer: 'Farm A',
      })
      const reopened = catalogue.products[0]

      expect(result.error).toBe(false)
      expect(get(reopened, 'name')).toBe('😀 soup')
      expect(get(reopened, 'price')).toBe(1.2)
    })

    it('allows corrected product data after a required-field validation error', () => {
      const catalogue = createProducerCatalogue()

      expect(catalogue.submit({
        name: '',
        price: '1.25',
        producer: 'Farm A',
      }).error).toBe(true)
      expect(catalogue.products).toEqual([])

      const result = catalogue.submit({
        name: 'apple',
        price: '1.25',
        producer: 'Farm A',
      })
      expect(result.error).toBe(false)
      expect(result.product.name).toBe('Apple')
    })

    it.each([
      ['excess precision', '1.234'],
      ['negative price', '-1'],
      ['null price', null],
      ['missing price', undefined],
    ])('rejects a producer price with %s', (_label, price) => {
      const catalogue = createProducerCatalogue()
      const input = {
        name: 'Apple',
        price,
        producer: 'Farm A',
      }

      expect(catalogue.submit(input).error).toBe(true)
      expect(catalogue.products).toEqual([])
    })

    it('keeps repeated producer submissions and duplicate names distinct', () => {
      const catalogue = createProducerCatalogue()
      const inputs = Array.from({ length: 100 }, (_, index) => ({
        name: `product ${index}`,
        price: '1.25',
        producer: `Farm ${index}`,
      }))
      inputs.push({
        name: 'product 0',
        price: '2.50',
        producer: 'Farm duplicate',
      })

      for (const input of inputs) {
        expect(catalogue.submit(input).error).toBe(false)
      }

      expect(catalogue.products).toHaveLength(101)
      expect(catalogue.products[0]).toMatchObject({
        name: 'Product 0',
        producer: 'Farm 0',
        price: 1.25,
      })
      expect(catalogue.products[100]).toMatchObject({
        name: 'Product 0',
        producer: 'Farm duplicate',
        price: 2.5,
      })
    })
  })
})

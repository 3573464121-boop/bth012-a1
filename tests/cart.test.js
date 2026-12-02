import { describe, it, expect, beforeEach } from 'vitest'
import { ShoppingCart } from '../src/cart.js'

describe('ShoppingCart', () => {
  let cart
  let products

  beforeEach(() => {
    cart = new ShoppingCart()
    products = [
      {
        id: 1,
        name: 'Laptop',
        description: 'High-performance laptop',
        price: 1000,
        quantityAvailable: 5
      },
      {
        id: 2,
        name: 'Mouse',
        description: 'Wireless mouse',
        price: 25,
        quantityAvailable: 50
      },
      {
        id: 3,
        name: 'Keyboard',
        description: 'Mechanical keyboard',
        price: 100,
        quantityAvailable: 0
      }
    ]
  })

  describe('Adding items to cart', () => {
    it('should add a single item to cart', () => {
      const product = products[0]
      cart.addItem(product, 1)

      expect(cart.getItems().length).toBe(1)
      expect(cart.getItems()[0].productId).toBe(1)
      expect(cart.getItems()[0].quantity).toBe(1)
      expect(cart.getItems()[0].totalPrice).toBe(1000)
    })

    it('should add multiple different items to cart', () => {
      cart.addItem(products[0], 1)
      cart.addItem(products[1], 2)

      expect(cart.getItems().length).toBe(2)
      expect(cart.getItems()[0].productId).toBe(1)
      expect(cart.getItems()[1].productId).toBe(2)
    })

    it('should increase quantity if item already in cart', () => {
      const product = products[0]
      cart.addItem(product, 1)
      cart.addItem(product, 2)

      expect(cart.getItems().length).toBe(1)
      expect(cart.getItems()[0].quantity).toBe(3)
      expect(cart.getItems()[0].totalPrice).toBe(3000)
    })

    it('should update totalPrice correctly when quantity changes', () => {
      const product = products[1] // Mouse: $25
      cart.addItem(product, 1)
      expect(cart.getItems()[0].totalPrice).toBe(25)

      cart.addItem(product, 3)
      expect(cart.getItems()[0].totalPrice).toBe(100) // 4 * 25
    })
  })

  describe('Error handling - invalid products', () => {
    it('should throw error when adding non-existent product', () => {
      expect(() => cart.addItem(null, 1)).toThrow('Product not found')
    })

    it('should throw error when adding undefined product', () => {
      expect(() => cart.addItem(undefined, 1)).toThrow('Product not found')
    })
  })

  describe('Error handling - invalid quantities', () => {
    it('should throw error when quantity is 0', () => {
      const product = products[0]
      expect(() => cart.addItem(product, 0)).toThrow(
        'Quantity must be a positive integer'
      )
    })

    it('should throw error when quantity is negative', () => {
      const product = products[0]
      expect(() => cart.addItem(product, -5)).toThrow(
        'Quantity must be a positive integer'
      )
    })

    it('should reject non-integer and invalid quantities', () => {
      const product = products[0]
      expect(() => cart.addItem(product, 1.5)).toThrow(
        'Quantity must be a positive integer'
      )
      expect(() => cart.addItem(product, Number.NaN)).toThrow(
        'Quantity must be a positive integer'
      )
    })

    it('should throw error when quantity exceeds available stock', () => {
      const product = products[0] // Available: 5
      expect(() => cart.addItem(product, 10)).toThrow(
        'Only 5 items available'
      )
    })

    it('should throw error when total quantity exceeds available stock', () => {
      const product = products[0] // Available: 5
      cart.addItem(product, 3)
      expect(() => cart.addItem(product, 3)).toThrow(
        'Only 5 items available total'
      )
    })

    it('should throw error when adding to out-of-stock product', () => {
      const product = products[2] // Keyboard: 0 available
      expect(() => cart.addItem(product, 1)).toThrow(
        'Only 0 items available'
      )
    })
  })

  describe('Cart total calculation', () => {
    it('should calculate correct total for single item', () => {
      cart.addItem(products[0], 1) // 1 * 1000 = 1000
      expect(cart.getTotal()).toBe(1000)
    })

    it('should calculate correct total for multiple quantities of one item', () => {
      cart.addItem(products[0], 3) // 3 * 1000 = 3000
      expect(cart.getTotal()).toBe(3000)
    })

    it('should calculate correct total for multiple different items', () => {
      cart.addItem(products[0], 1) // 1 * 1000 = 1000
      cart.addItem(products[1], 2) // 2 * 25 = 50
      expect(cart.getTotal()).toBe(1050)
    })

    it('should return 0 for empty cart', () => {
      expect(cart.getTotal()).toBe(0)
    })

    it('should calculate total with decimal prices correctly', () => {
      const testProducts = [
        {
          id: 100,
          name: 'Item A',
          price: 10.5,
          quantityAvailable: 10
        }
      ]
      cart.addItem(testProducts[0], 2) // 2 * 10.5 = 21
      expect(cart.getTotal()).toBe(21)
    })
  })

  describe('Cart status checks', () => {
    it('should return true for isEmpty on empty cart', () => {
      expect(cart.isEmpty()).toBe(true)
    })

    it('should return false for isEmpty after adding item', () => {
      cart.addItem(products[0], 1)
      expect(cart.isEmpty()).toBe(false)
    })

    it('should return true for isEmpty after clearing cart', () => {
      cart.addItem(products[0], 1)
      cart.clear()
      expect(cart.isEmpty()).toBe(true)
    })
  })

  describe('Removing items', () => {
    it('should remove item from cart', () => {
      cart.addItem(products[0], 1)
      cart.addItem(products[1], 1)
      cart.removeItem(1)

      expect(cart.getItems().length).toBe(1)
      expect(cart.getItems()[0].productId).toBe(2)
    })

    it('should not throw error when removing non-existent item', () => {
      cart.addItem(products[0], 1)
      expect(() => cart.removeItem(999)).not.toThrow()
      expect(cart.getItems().length).toBe(1)
    })
  })

  describe('Checkout process', () => {
    it('should throw error when checking out with empty cart', () => {
      expect(() => cart.checkout(products)).toThrow(
        'Cannot checkout with an empty cart'
      )
    })

    it('should return correct total on successful checkout', () => {
      cart.addItem(products[0], 1) // 1 * 1000 = 1000
      cart.addItem(products[1], 2) // 2 * 25 = 50
      const result = cart.checkout(products)

      expect(result.total).toBe(1050)
    })

    it('should reduce product quantities after checkout', () => {
      const initialLaptopQty = products[0].quantityAvailable // 5
      const initialMouseQty = products[1].quantityAvailable // 50

      cart.addItem(products[0], 2)
      cart.addItem(products[1], 3)
      cart.checkout(products)

      expect(products[0].quantityAvailable).toBe(initialLaptopQty - 2) // 3
      expect(products[1].quantityAvailable).toBe(initialMouseQty - 3) // 47
    })

    it('should clear cart after successful checkout', () => {
      cart.addItem(products[0], 1)
      cart.checkout(products)

      expect(cart.isEmpty()).toBe(true)
      expect(cart.getItems().length).toBe(0)
    })

    it('should return updated products after checkout', () => {
      cart.addItem(products[0], 2)
      const result = cart.checkout(products)

      expect(result.updatedProducts.length).toBeGreaterThan(0)
      expect(result.updatedProducts[0].quantityAvailable).toBe(3) // 5 - 2
    })

    it('should throw error if product no longer in inventory during checkout', () => {
      cart.addItem(products[0], 1)
      products[0].id = 999 // Simulate product being removed

      expect(() => cart.checkout(products)).toThrow()
    })

    it('should throw error if insufficient stock during checkout', () => {
      cart.addItem(products[0], 5)
      products[0].quantityAvailable = 2 // Reduce available stock

      expect(() => cart.checkout(products)).toThrow(
        'Insufficient stock for'
      )
    })

    it('should not change any stock if checkout validation fails', () => {
      cart.addItem(products[0], 1)
      cart.addItem(products[1], 2)
      products[1].quantityAvailable = 1

      expect(() => cart.checkout(products)).toThrow()
      expect(products[0].quantityAvailable).toBe(5)
      expect(products[1].quantityAvailable).toBe(1)
      expect(cart.isEmpty()).toBe(false)
    })

    it('should handle multiple different items checkout correctly', () => {
      // Re-set keyboard quantity for testing purposes
      products[2].quantityAvailable = 10

      cart.addItem(products[0], 1) // 1000
      cart.addItem(products[1], 2) // 50
      cart.addItem(products[2], 1) // 100

      const result = cart.checkout(products)
      expect(result.total).toBe(1150)
      expect(result.itemsCount).toBe(3)
    })
  })

  describe('Cart chaining', () => {
    it('should support method chaining for addItem', () => {
      // Re-set keyboard quantity for testing purposes
      products[2].quantityAvailable = 10

      cart
        .addItem(products[0], 1)
        .addItem(products[1], 2)
        .addItem(products[2], 1)

      expect(cart.getItems().length).toBe(3)
    })

    it('should support method chaining for removeItem', () => {
      cart.addItem(products[0], 1)
      cart.addItem(products[1], 1)

      const result = cart.removeItem(1).removeItem(2)
      expect(cart.isEmpty()).toBe(true)
    })

    it('should support method chaining for clear', () => {
      cart.addItem(products[0], 1)
      const result = cart.clear()
      expect(cart.isEmpty()).toBe(true)
    })
  })
})

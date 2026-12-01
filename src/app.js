import readline from 'readline'
import { ShoppingCart } from './cart.js'

const products = [
  {
    id: 1,
    name: 'Laptop',
    description: 'High-performance laptop for developers',
    price: 1000,
    quantityAvailable: 5
  },
  {
    id: 2,
    name: 'Wireless Mouse',
    description: 'Ergonomic wireless mouse',
    price: 25,
    quantityAvailable: 50
  },
  {
    id: 3,
    name: 'Mechanical Keyboard',
    description: 'RGB mechanical keyboard with 10 profiles',
    price: 100,
    quantityAvailable: 20
  },
  {
    id: 4,
    name: 'Monitor',
    description: '4K UHD Display',
    price: 300,
    quantityAvailable: 10
  },
  {
    id: 5,
    name: 'USB-C Hub',
    description: 'Multi-port USB-C hub',
    price: 50,
    quantityAvailable: 30
  }
]

const cart = new ShoppingCart()

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
})

function displayProducts() {
  console.clear()
  console.log('='.repeat(60))
  console.log('Welcome to the CLI Shopping Cart System 🛒')
  console.log('='.repeat(60))
  console.log('\nAvailable Products:\n')

  products.forEach(product => {
    const status =
      product.quantityAvailable > 0
        ? `${product.quantityAvailable} in stock`
        : 'Out of stock'
    console.log(`[${product.id}] ${product.name}`)
    console.log(`    Price: $${product.price}`)
    console.log(`    ${product.description}`)
    console.log(`    Status: ${status}\n`)
  })
}

function displayCart() {
  console.log('\n' + '-'.repeat(60))
  console.log('Shopping Cart:')
  console.log('-'.repeat(60))

  if (cart.isEmpty()) {
    console.log('Your cart is empty.')
  } else {
    cart.getItems().forEach(item => {
      console.log(
        `${item.name} x${item.quantity} = $${item.totalPrice.toFixed(2)}`
      )
    })
    console.log('-'.repeat(60))
    console.log(`Total: $${cart.getTotal().toFixed(2)}`)
  }
  console.log('-'.repeat(60) + '\n')
}

function askForAction() {
  const options = [
    '1. Add item to cart',
    '2. View cart',
    '3. Remove item from cart',
    '4. Checkout',
    '5. Exit'
  ]

  console.log('What would you like to do?')
  options.forEach(option => console.log(`  ${option}`))

  rl.question('\nEnter your choice (1-5): ', handleAction)
}

function handleAction(choice) {
  switch (choice.trim()) {
    case '1':
      askForProduct()
      break
    case '2':
      displayCart()
      askForAction()
      break
    case '3':
      askForRemoval()
      break
    case '4':
      processCheckout()
      break
    case '5':
      console.log(
        '\nThank you for shopping! Goodbye! 👋\n'
      )
      rl.close()
      break
    default:
      console.log('Invalid choice. Please enter 1-5.\n')
      askForAction()
  }
}

function askForProduct() {
  displayProducts()
  displayCart()

  rl.question(
    'Enter product ID to add to cart (or 0 to go back): ',
    productId => {
      const id = parseInt(productId)

      if (id === 0) {
        askForAction()
        return
      }

      const product = products.find(p => p.id === id)

      if (!product) {
        console.log('❌ Product not found. Please enter a valid product ID.\n')
        askForProduct()
        return
      }

      rl.question(
        `How many ${product.name}(s) would you like to add? `,
        quantity => {
          const qty = parseInt(quantity)

          try {
            cart.addItem(product, qty)
            console.log(
              `✅ Added ${qty} ${product.name}(s) to your cart.\n`
            )
            askForAction()
          } catch (error) {
            console.log(`❌ Error: ${error.message}\n`)
            askForProduct()
          }
        }
      )
    }
  )
}

function askForRemoval() {
  displayCart()

  if (cart.isEmpty()) {
    console.log('Your cart is empty. Nothing to remove.\n')
    askForAction()
    return
  }

  console.log('Items in cart:')
  cart.getItems().forEach((item, index) => {
    console.log(`[${index + 1}] ${item.name}`)
  })

  rl.question(
    '\nEnter product ID to remove (or 0 to go back): ',
    productId => {
      const id = parseInt(productId)

      if (id === 0) {
        askForAction()
        return
      }

      const item = cart.getItems().find(i => i.productId === id)

      if (!item) {
        console.log('❌ Item not found in cart.\n')
        askForRemoval()
        return
      }

      cart.removeItem(id)
      console.log(`✅ Removed ${item.name} from cart.\n`)
      askForAction()
    }
  )
}

function processCheckout() {
  displayCart()

  if (cart.isEmpty()) {
    console.log('❌ Cannot checkout with an empty cart.\n')
    askForAction()
    return
  }

  rl.question(
    'Proceed with checkout? (yes/no): ',
    confirmation => {
      if (confirmation.toLowerCase() !== 'yes' && confirmation.toLowerCase() !== 'y') {
        console.log('Checkout cancelled.\n')
        askForAction()
        return
      }

      try {
        const result = cart.checkout(products)
        console.log('\n' + '='.repeat(60))
        console.log('✅ Checkout Successful!')
        console.log('='.repeat(60))
        console.log(`Total Amount: $${result.total.toFixed(2)}`)
        console.log(`Items Purchased: ${result.itemsCount}`)
        console.log('='.repeat(60) + '\n')
        askForAction()
      } catch (error) {
        console.log(`❌ Checkout failed: ${error.message}\n`)
        askForAction()
      }
    }
  )
}

// Start the application
console.log('\nInitializing Shopping Cart System...\n')
askForAction()

# Assignment 1 - Solution Design

## Test specifications

The `ShoppingCart` class is tested independently from the command-line interface. The tests use fresh products and a fresh cart before each case.

- Adding one product stores its id, quantity, price and total price.
- Adding different products creates separate cart entries.
- Adding the same product again increases its quantity and total price.
- Adding a missing product, zero quantity, negative quantity, or more than the available stock raises an error.
- Adding a repeated product beyond the total available stock raises an error.
- The total is correct for an empty cart, one item, several quantities, several products, and decimal prices.
- `isEmpty` is true for a new cart and after clearing, and false after adding an item.
- Removing an existing item removes it; removing an unknown item does not throw.
- Checkout rejects an empty cart, rejects missing inventory and insufficient stock, decreases inventory, returns the total and number of purchased products, and clears the cart after success.
- `addItem`, `removeItem`, and `clear` return the cart so operations can be chained.

## Program design

`ShoppingCart` stores cart entries in an array. Each entry contains `productId`, `name`, `price`, `quantity`, and `totalPrice`.

- `addItem(product, quantity)` validates the product, quantity, and stock, then adds or updates an entry. It returns the cart and throws an error for invalid input.
- `removeItem(productId)` removes the matching entry and returns the cart.
- `getItems()` returns the entries; `getTotal()` sums their total prices; `isEmpty()` reports whether the cart has no entries; `clear()` empties it and returns the cart.
- `checkout(products)` validates inventory, decreases each product's `quantityAvailable`, returns the total, purchased-item count, and updated products, then clears the cart. It throws if checkout is impossible.

The CLI in `src/app.js` owns the product list and uses Node's `readline` module. It separates product display, cart display, action selection, adding, removing, and checkout. After each completed action it returns to the menu; exit closes the readline interface.

The design keeps business rules in `ShoppingCart`, so they can be tested without terminal input. The CLI is a thin interaction layer that translates user input into calls to the tested class. Invalid input is reported to the user and the menu remains usable.

## Assumptions

Prices are represented as numbers and displayed to two decimals. The cart exists only in memory. A product can appear once in the cart; repeated additions increase its quantity. Checkout changes stock only after all cart entries have passed validation.

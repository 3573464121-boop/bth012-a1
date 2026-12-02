# Assignment 1 Part B - Video Walkthrough Outline

Target length: 12-15 minutes. Open the project in VS Code before recording.

## 1. Introduction (1 minute)

- State that the program is a Node.js command-line shopping cart.
- Show the project structure: `src/app.js`, `src/cart.js`, and `tests/cart.test.js`.
- Explain that business logic is separated from terminal interaction to make testing easy.

## 2. Test strategy (4-5 minutes)

- Show `beforeEach`: every test receives a fresh cart and product inventory.
- Explain the main success cases for adding one product, different products, and repeated products.
- Explain validation tests: missing product, invalid quantity, and insufficient stock.
- Explain total calculation and empty-cart behavior.
- Explain checkout tests: correct total, stock reduction, cart clearing, missing inventory, insufficient stock, and the atomic checkout test.
- Run `npm run tests` and show that all tests pass.

## 3. ShoppingCart implementation (4-5 minutes)

- `constructor`: the cart starts as an empty array.
- `addItem`: validate first, find an existing entry, then update or append it.
- `getTotal`, `isEmpty`, `getItems`, `removeItem`, and `clear`: explain each small responsibility.
- `checkout`: validate every purchase before changing stock, then decrease quantities and clear the cart.
- Explain why validation-before-mutation prevents a partially completed checkout.

## 4. CLI implementation and demonstration (2-3 minutes)

- Show the product array and its required properties.
- Explain the readline menu loop and how user input calls ShoppingCart methods.
- Run `npm run start`.
- Add two products, view the cart, demonstrate one invalid input, and complete checkout.

## 5. Docker and conclusion (1 minute)

- Show that the Dockerfile clones the public GitHub repository and starts `src/app.js`.
- Briefly run or mention the verified Docker command:
  `docker build --no-cache -t assignment1 . && docker run --rm -it assignment1`
- Summarize the main design choice: testable business logic plus a thin CLI layer.

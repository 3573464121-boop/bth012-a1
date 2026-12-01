// Shopping cart business logic
export class ShoppingCart {
  constructor() {
    this.items = [];
  }

  addItem(product, quantity) {
    if (!product) {
      throw new Error('Product not found');
    }

    if (quantity <= 0) {
      throw new Error('Quantity must be greater than 0');
    }

    if (quantity > product.quantityAvailable) {
      throw new Error(`Only ${product.quantityAvailable} items available`);
    }

    // Check if product already in cart
    const existingItem = this.items.find(item => item.productId === product.id);
    if (existingItem) {
      const newQuantity = existingItem.quantity + quantity;
      if (newQuantity > product.quantityAvailable) {
        throw new Error(`Only ${product.quantityAvailable} items available total`);
      }
      existingItem.quantity = newQuantity;
      existingItem.totalPrice = existingItem.quantity * product.price;
    } else {
      this.items.push({
        productId: product.id,
        name: product.name,
        price: product.price,
        quantity,
        totalPrice: quantity * product.price
      });
    }

    return this;
  }

  removeItem(productId) {
    this.items = this.items.filter(item => item.productId !== productId);
    return this;
  }

  getTotal() {
    return this.items.reduce((sum, item) => sum + item.totalPrice, 0);
  }

  isEmpty() {
    return this.items.length === 0;
  }

  getItems() {
    return this.items;
  }

  clear() {
    this.items = [];
    return this;
  }

  checkout(products) {
    if (this.isEmpty()) {
      throw new Error('Cannot checkout with an empty cart');
    }

    const total = this.getTotal();
    const updatedProducts = [];

    // Reduce quantities and validate
    for (const cartItem of this.items) {
      const product = products.find(p => p.id === cartItem.productId);
      if (!product) {
        throw new Error(`Product ${cartItem.productId} not found in inventory`);
      }

      if (cartItem.quantity > product.quantityAvailable) {
        throw new Error(`Insufficient stock for ${product.name}`);
      }

      product.quantityAvailable -= cartItem.quantity;
      updatedProducts.push(product);
    }

    this.clear();
    return {
      total,
      itemsCount: updatedProducts.length,
      updatedProducts
    };
  }
}

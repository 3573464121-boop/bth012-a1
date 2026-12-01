# JavaScript 购物车系统 - 详细学习指南

*为 JavaScript 入门小白准备的完整讲解*

## 📚 前置知识

- 基础 JavaScript 语法（变量、函数、对象）
- 数组操作（push、find、filter、reduce）
- 错误处理（try/catch）
- ES6 模块系统（import/export）

如果这些你还不太熟悉，先学习这些基础概念会很有帮助。

---

## 第一部分：项目结构理解

### 文件夹布局

```
a1/
├── src/              ← 源代码（你写的代码）
│   ├── app.js        ← 用户界面（CLI）
│   └── cart.js       ← 业务逻辑
├── tests/            ← 测试代码
│   └── cart.test.js  ← 所有测试用例
├── package.json      ← 项目配置文件
├── vitest.config.js  ← 测试框架配置
└── README.md         ← 项目说明
```

### 为什么要分离代码？

**核心思想**：分离"业务逻辑"和"用户交互"

```
app.js (用户交互层)
  ↓ 使用 ↓
cart.js (业务逻辑层)
```

- **cart.js** 只负责购物车的逻辑（加、减、算账）
- **app.js** 只负责与用户交互（问用户、显示结果）
- 这样可以独立测试每一层，代码更容易维护

---

## 第二部分：核心代码讲解

### 1. 购物车类的设计 (src/cart.js)

#### 什么是类（Class）？

类是一个蓝图，用来创建对象。就像用蛋糕模具做蛋糕一样：

```javascript
// 定义一个类
class ShoppingCart {
  constructor() {
    this.items = []  // 用来存储购物车中的商品
  }

  // 类的方法（行为）
  addItem(product, quantity) {
    // 添加商品的逻辑
  }
}

// 创建一个购物车实例（具体的蛋糕）
const myCart = new ShoppingCart()
myCart.addItem(product, 2)  // 使用购物车
```

#### 购物车的核心方法

##### 1️⃣ addItem - 添加商品

```javascript
addItem(product, quantity) {
  // 步骤1：验证产品是否存在
  if (!product) {
    throw new Error('Product not found')
  }

  // 步骤2：验证数量是否合法
  if (quantity <= 0) {
    throw new Error('Quantity must be greater than 0')
  }

  // 步骤3：验证库存是否充足
  if (quantity > product.quantityAvailable) {
    throw new Error(`Only ${product.quantityAvailable} items available`)
  }

  // 步骤4：检查购物车中是否已有该商品
  const existingItem = this.items.find(item => item.productId === product.id)
  
  if (existingItem) {
    // 如果有，增加数量
    const newQuantity = existingItem.quantity + quantity
    if (newQuantity > product.quantityAvailable) {
      throw new Error(`Only ${product.quantityAvailable} items available total`)
    }
    existingItem.quantity = newQuantity
    existingItem.totalPrice = existingItem.quantity * product.price
  } else {
    // 如果没有，添加新商品
    this.items.push({
      productId: product.id,
      name: product.name,
      price: product.price,
      quantity,
      totalPrice: quantity * product.price
    })
  }

  return this  // 支持方法链式调用
}
```

**关键概念**：
- `throw new Error()` - 抛出错误，停止执行
- `find()` - 在数组中查找第一个符合条件的元素
- `return this` - 返回当前对象本身，允许链式调用

##### 2️⃣ getTotal - 计算总价

```javascript
getTotal() {
  // reduce 是一个强大的数组方法，可以把数组汇总成一个值
  return this.items.reduce((sum, item) => sum + item.totalPrice, 0)
}
```

**这行代码做了什么？**

```javascript
// 假设购物车中有这些商品：
// [{totalPrice: 1000}, {totalPrice: 50}]

// reduce 的工作过程：
// 初始值 sum = 0
// 第1轮：sum = 0 + 1000 = 1000
// 第2轮：sum = 1000 + 50 = 1050
// 返回结果：1050
```

##### 3️⃣ checkout - 结账

```javascript
checkout(products) {
  // 步骤1：检查购物车是否为空
  if (this.isEmpty()) {
    throw new Error('Cannot checkout with an empty cart')
  }

  // 步骤2：计算总价
  const total = this.getTotal()
  const updatedProducts = []

  // 步骤3：验证和扣除库存
  for (const cartItem of this.items) {
    const product = products.find(p => p.id === cartItem.productId)
    if (!product) {
      throw new Error(`Product ${cartItem.productId} not found in inventory`)
    }

    if (cartItem.quantity > product.quantityAvailable) {
      throw new Error(`Insufficient stock for ${product.name}`)
    }

    // 扣除库存
    product.quantityAvailable -= cartItem.quantity
    updatedProducts.push(product)
  }

  // 步骤4：清空购物车
  this.clear()

  // 步骤5：返回交易结果
  return {
    total,
    itemsCount: updatedProducts.length,
    updatedProducts
  }
}
```

---

### 2. 用户交互（CLI）(src/app.js)

#### 理解 readline 模块

`readline` 是 Node.js 内置的模块，用来从命令行读取用户输入。

```javascript
import readline from 'readline'

// 创建一个 readline 接口
const rl = readline.createInterface({
  input: process.stdin,   // 输入来自标准输入（键盘）
  output: process.stdout  // 输出到标准输出（屏幕）
})

// 提问用户
rl.question('请输入你的名字: ', (name) => {
  console.log(`你好, ${name}!`)
  rl.close()  // 关闭接口
})
```

#### CLI 应用流程

```
启动应用
  ↓
显示产品列表
  ↓
显示菜单选项
  ↓
等待用户输入
  ↓
根据选择执行操作
  ↓
返回菜单（循环）
```

#### 核心函数

##### 1️⃣ displayProducts - 显示产品列表

```javascript
function displayProducts() {
  console.clear()  // 清空屏幕
  console.log('Welcome to the CLI Shopping Cart System 🛒')
  
  // 遍历每个产品
  products.forEach(product => {
    const status = product.quantityAvailable > 0 
      ? `${product.quantityAvailable} in stock` 
      : 'Out of stock'
    
    console.log(`[${product.id}] ${product.name}`)
    console.log(`    Price: $${product.price}`)
    console.log(`    ${product.description}`)
    console.log(`    Status: ${status}\n`)
  })
}
```

##### 2️⃣ askForProduct - 处理添加商品

```javascript
function askForProduct() {
  rl.question('Enter product ID to add to cart: ', productId => {
    const id = parseInt(productId)  // 将字符串转换为数字
    
    const product = products.find(p => p.id === id)
    
    if (!product) {
      console.log('❌ Product not found.')
      askForProduct()  // 递归：再次询问
      return
    }

    rl.question(`How many ${product.name}(s)? `, quantity => {
      const qty = parseInt(quantity)
      
      try {
        cart.addItem(product, qty)
        console.log(`✅ Added ${qty} ${product.name}(s) to your cart.`)
        askForAction()  // 返回主菜单
      } catch (error) {
        console.log(`❌ Error: ${error.message}`)
        askForProduct()  // 重新询问
      }
    })
  })
}
```

**学习点**：
- `try/catch` - 尝试执行代码，如果出错则捕获错误
- `parseInt()` - 把字符串转换为整数
- 递归调用 - 函数可以调用自己

---

## 第三部分：单元测试讲解

### 什么是单元测试？

单元测试是小程序，验证你的代码是否按预期工作。

```javascript
// 一个简单的测试
import { describe, it, expect } from 'vitest'

describe('计算器', () => {
  it('应该正确计算 1 + 1', () => {
    const result = 1 + 1
    expect(result).toBe(2)  // 验证结果是否为 2
  })
})
```

### Vitest 基础

#### 1️⃣ describe - 组织测试

```javascript
describe('ShoppingCart', () => {
  // 这里面是所有关于 ShoppingCart 的测试
})

describe('Adding items to cart', () => {
  // 这里面是所有关于"添加商品"的测试
})
```

#### 2️⃣ it - 单个测试

```javascript
it('should add a single item to cart', () => {
  // 测试代码
})
```

#### 3️⃣ expect - 验证结果

```javascript
expect(value).toBe(expectedValue)        // 检查是否相等
expect(array).toHaveLength(3)            // 检查数组长度
expect(function).toThrow('Error message') // 检查是否抛出错误
expect(value).toBeGreaterThan(5)         // 检查是否大于5
```

### 测试例子讲解

#### 例子1：添加单个商品

```javascript
it('should add a single item to cart', () => {
  // 准备：创建一个产品
  const product = products[0]  // 选择第一个产品
  
  // 执行：将商品添加到购物车
  cart.addItem(product, 1)
  
  // 验证：检查购物车是否正确
  expect(cart.getItems().length).toBe(1)           // 购物车中有1个商品
  expect(cart.getItems()[0].productId).toBe(1)     // 商品ID是1
  expect(cart.getItems()[0].quantity).toBe(1)      // 数量是1
  expect(cart.getItems()[0].totalPrice).toBe(1000) // 总价是1000
})
```

#### 例子2：测试错误处理

```javascript
it('should throw error when quantity exceeds available stock', () => {
  const product = products[0]  // 假设库存是5个
  
  // 验证：添加超过库存数量应该抛出错误
  expect(() => cart.addItem(product, 10)).toThrow(
    'Only 5 items available'
  )
  // 注意：错误被正确抛出，测试通过 ✓
})
```

#### 例子3：测试状态变化

```javascript
it('should reduce product quantities after checkout', () => {
  const initialQty = products[0].quantityAvailable  // 初始库存
  
  cart.addItem(products[0], 2)  // 添加2个
  cart.checkout(products)        // 结账
  
  // 验证：库存应该减少2个
  expect(products[0].quantityAvailable).toBe(initialQty - 2)
})
```

### beforeEach - 测试前的准备

```javascript
beforeEach(() => {
  // 每个测试开始前都会运行这段代码
  cart = new ShoppingCart()  // 创建新的购物车
  products = [
    // 重置产品列表
    { id: 1, name: 'Laptop', price: 1000, quantityAvailable: 5 },
    // ...
  ]
})

// 这样每个测试都有一个"干净"的环境，不会互相影响
```

---

## 第四部分：运行和调试

### 运行测试

```bash
# 运行所有测试，进入监视模式（文件改变时自动重新运行）
npm test

# 运行所有测试，一次性运行后退出
npx vitest run

# 查看详细的测试报告
npx vitest run --reporter=verbose
```

### 运行应用

```bash
# 启动CLI应用
npm start

# 然后按照菜单提示操作
```

### 常见问题

**Q: 为什么我修改代码后测试自动重新运行？**
A: Vitest 的监视模式可以检测文件变化。如果不想要这个，用 `npx vitest run` 替代。

**Q: 如何只运行某一个测试？**
A: 在 it() 前面加 `.only`：
```javascript
it.only('should add a single item', () => {
  // 只有这个测试会运行
})
```

**Q: 怎样跳过某个测试？**
A: 使用 `.skip`：
```javascript
it.skip('不想运行的测试', () => {
  // 这个测试会被跳过
})
```

---

## 第五部分：JavaScript 核心概念回顾

### 1. 箭头函数

```javascript
// 传统函数
function add(a, b) {
  return a + b
}

// 箭头函数（等价）
const add = (a, b) => a + b

// 多行箭头函数
const add = (a, b) => {
  const sum = a + b
  return sum
}
```

### 2. 数组方法

```javascript
const items = [
  { id: 1, name: 'A', price: 10 },
  { id: 2, name: 'B', price: 20 }
]

// find - 查找第一个符合条件的
const item = items.find(item => item.id === 1)

// filter - 过滤出所有符合条件的
const expensive = items.filter(item => item.price > 15)

// map - 转换数组
const names = items.map(item => item.name)  // ['A', 'B']

// reduce - 汇总成一个值
const total = items.reduce((sum, item) => sum + item.price, 0)  // 30
```

### 3. 对象解构

```javascript
const product = { id: 1, name: 'Laptop', price: 1000 }

// 传统方式
const id = product.id
const name = product.name

// 解构方式（更简洁）
const { id, name } = product
```

### 4. 模板字符串

```javascript
const name = 'Alice'
const age = 25

// 传统字符串拼接
const message = 'Hello, ' + name + '. You are ' + age + ' years old.'

// 模板字符串（更清楚）
const message = `Hello, ${name}. You are ${age} years old.`
```

### 5. 异常处理

```javascript
try {
  // 尝试执行可能出错的代码
  const result = riskyOperation()
  console.log('成功:', result)
} catch (error) {
  // 如果发生错误，在这里处理
  console.log('错误:', error.message)
} finally {
  // 无论是否出错，都会执行这里
  console.log('操作完成')
}
```

---

## 第六部分：学习路线图

### ✅ 你已经学到的

1. ✓ 类的设计和使用
2. ✓ 数组和对象操作
3. ✓ 错误处理
4. ✓ 单元测试基础
5. ✓ CLI 交互编程

### 📈 下一步学习

1. **异步编程**
   - Promise
   - async/await
   - 处理API请求

2. **数据持久化**
   - 文件系统操作 (fs 模块)
   - 数据库 (SQLite, MongoDB)
   - JSON 序列化

3. **Web 开发**
   - Express.js 框架
   - REST API 设计
   - 前端 JavaScript

4. **项目管理**
   - Git 版本控制
   - NPM 包管理
   - 项目部署

---

## 调试技巧

### 1. 使用 console.log() 调试

```javascript
function addItem(product, quantity) {
  console.log('开始添加商品...')
  console.log('产品:', product)
  console.log('数量:', quantity)
  
  // 你的代码
  
  console.log('添加完成！')
}
```

### 2. 使用 debugger

```javascript
function addItem(product, quantity) {
  debugger  // 在这里暂停执行
  // 你的代码
}

// 运行: node --inspect app.js
// 然后在浏览器中打开 chrome://inspect
```

### 3. 单步执行测试

```bash
# 运行单个测试文件
npx vitest run tests/cart.test.js

# 运行包含特定关键字的测试
npx vitest run -t "should add"
```

---

## 总结

这个购物车项目展示了：

1. **代码组织** - 分离业务逻辑和用户交互
2. **面向对象** - 使用类来建模现实世界的对象
3. **错误处理** - 优雅地处理错误情况
4. **测试驱动** - 用测试来验证代码正确性
5. **命令行应用** - 创建交互式的 CLI 应用

🎉 **祝贺！** 你现在已经掌握了 Node.js 应用开发的基础。继续练习和探索，会越来越熟练的！

---

## 推荐资源

- [MDN JavaScript 教程](https://developer.mozilla.org/en-US/docs/Web/JavaScript)
- [Node.js 官方文档](https://nodejs.org/en/docs/)
- [Vitest 文档](https://vitest.dev/)
- [JavaScript.info](https://javascript.info/) - 从零开始学 JavaScript

---

有任何问题？在代码中加入 `console.log()` 来查看变量的值，或者查看对应的测试用例来理解预期的行为！

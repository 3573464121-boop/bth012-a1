# 快速参考卡片

## 🚀 快速命令

```bash
# 安装依赖
npm install

# 运行测试（监视模式）
npm test

# 运行测试（一次性）
npx vitest run

# 启动应用
npm start

# 显示帮助
npm help
```

## 📦 项目结构一览

| 文件 | 用途 |
|------|------|
| `src/cart.js` | 购物车核心逻辑 |
| `src/app.js` | 命令行界面 |
| `tests/cart.test.js` | 32个单元测试 |
| `package.json` | 项目配置 |
| `README.md` | 项目说明 |
| `LEARNING_GUIDE.md` | 详细学习指南 |

## 🛒 ShoppingCart 类 API

```javascript
import { ShoppingCart } from './src/cart.js'

const cart = new ShoppingCart()

// 添加商品
cart.addItem(product, quantity)    // 返回 this (支持链式调用)

// 获取商品列表
cart.getItems()                    // 返回 [{productId, name, price, quantity, totalPrice}]

// 计算总价
cart.getTotal()                    // 返回 number

// 检查是否为空
cart.isEmpty()                     // 返回 boolean

// 移除商品
cart.removeItem(productId)         // 返回 this

// 清空购物车
cart.clear()                       // 返回 this

// 结账
cart.checkout(products)            // 返回 {total, itemsCount, updatedProducts}
```

## 📝 产品对象结构

```javascript
{
  id: 1,                    // 唯一标识符
  name: 'Laptop',          // 产品名称
  description: '...',      // 产品描述
  price: 1000,             // 价格（数字）
  quantityAvailable: 5     // 库存数量
}
```

## 🧪 Vitest 常用方法

### 断言方法

```javascript
expect(value).toBe(expected)              // 严格相等 (===)
expect(value).toEqual(expected)           // 深度相等
expect(array).toHaveLength(5)             // 数组长度
expect(value).toBeGreaterThan(5)          // 大于
expect(value).toBeLessThan(5)             // 小于
expect(fn).toThrow('Error message')       // 抛出错误
expect(boolean).toBe(true)                // 布尔值
expect(value).toBeDefined()               // 已定义
expect(value).toBeNull()                  // 是null
```

### 测试组织

```javascript
describe('分组名', () => {      // 创建一个测试分组
  beforeEach(() => {})          // 每个测试前运行
  afterEach(() => {})           // 每个测试后运行
  
  it('测试描述', () => {})      // 创建一个测试
  it.skip('跳过的测试', () => {}) // 跳过测试
  it.only('只运行这个', () => {}) // 只运行这个测试
})
```

## 🎯 常见错误信息

| 错误 | 原因 | 解决方案 |
|------|------|--------|
| `Product not found` | 产品不存在或为null | 检查产品ID是否正确 |
| `Quantity must be greater than 0` | 数量≤0 | 输入正整数 |
| `Only X items available` | 库存不足 | 减少购买数量 |
| `Cannot checkout with an empty cart` | 空购物车结账 | 先添加商品到购物车 |

## 💡 代码片段

### 创建购物车

```javascript
import { ShoppingCart } from './src/cart.js'

const cart = new ShoppingCart()
```

### 添加商品（链式调用）

```javascript
cart
  .addItem(product1, 1)
  .addItem(product2, 2)
  .addItem(product3, 3)

console.log(`总价: $${cart.getTotal()}`)
```

### 安全的结账

```javascript
try {
  const result = cart.checkout(products)
  console.log(`✅ 结账成功！总价：$${result.total}`)
} catch (error) {
  console.log(`❌ 结账失败：${error.message}`)
}
```

### 使用 map 显示购物车

```javascript
cart.getItems().forEach(item => {
  console.log(`${item.name} × ${item.quantity} = $${item.totalPrice}`)
})
```

## 🔍 调试方法

### 1. 打印变量
```javascript
console.log('购物车内容:', cart.getItems())
console.log('总价:', cart.getTotal())
```

### 2. 检查产品库存
```javascript
const product = products.find(p => p.id === 1)
console.log(`${product.name} 库存: ${product.quantityAvailable}`)
```

### 3. 测试中调试
```javascript
it('测试名称', () => {
  console.log('调试信息:') // 运行测试后在终端可以看到
  cart.addItem(product, 1)
})
```

## 🎓 学习顺序建议

1. **第1步** - 阅读 README.md
2. **第2步** - 查看 LEARNING_GUIDE.md 中的"项目结构理解"
3. **第3步** - 研究 src/cart.js 的核心方法
4. **第4步** - 查看 tests/cart.test.js 的测试例子
5. **第5步** - 理解 src/app.js 的 CLI 流程
6. **第6步** - 运行应用并手动测试
7. **第7步** - 修改代码，看测试是否失败

## 📊 测试覆盖情况

| 功能模块 | 测试数 | 覆盖范围 |
|---------|-------|--------|
| 添加商品 | 4 | 单个、多个、重复、链式调用 |
| 错误处理 | 8 | 产品验证、数量验证、库存验证 |
| 价格计算 | 5 | 单个、多个、小数、空购物车 |
| 购物车状态 | 3 | 空检查、清空操作 |
| 商品移除 | 2 | 移除存在/不存在的商品 |
| 结账流程 | 6 | 空购物车、库存扣除、多个商品 |

**总计：32个测试，全部通过 ✅**

## 🚨 注意事项

⚠️ **不要直接修改以下内容**（除非你知道你在做什么）：
- `package.json` 的版本号和依赖
- `vitest.config.js` 的配置
- 已有的测试用例

✅ **可以自由修改**：
- 产品列表
- 购物车界面文字
- 添加新功能
- 编写新的测试

## 🤔 常见问题

**Q: 如何添加新产品？**
```javascript
// 在 src/app.js 中的 products 数组添加：
{
  id: 6,
  name: 'Product Name',
  description: 'Description',
  price: 100,
  quantityAvailable: 10
}
```

**Q: 如何改变菜单显示？**
A: 编辑 `src/app.js` 中的 `askForAction()` 函数

**Q: 测试为什么失败？**
A: 
1. 运行 `npm test` 查看错误信息
2. 读一下 LEARNING_GUIDE.md
3. 在代码中加 `console.log()` 调试
4. 查看对应的测试用例 (tests/cart.test.js)

## 📞 获取帮助

- 📖 查看 LEARNING_GUIDE.md
- 🔍 查看测试用例 (tests/cart.test.js)
- 💻 加入 console.log() 调试
- 📚 查看 README.md

---

**记住**：编程是通过实践学习的。不要害怕修改代码和运行测试！ 🎉

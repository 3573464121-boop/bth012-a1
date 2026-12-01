# 命令行购物车系统 🛒

一个用 Node.js 构建的基于文本的购物车系统，具有完整的 Vitest 单元测试覆盖。

## 快速开始

### 1. 安装依赖
```bash
npm install
```

### 2. 运行测试
```bash
# 运行所有测试
npm test

# 或者只运行一次（不进入监视模式）
npx vitest run
```

### 3. 运行应用程序
```bash
npm start
```

## 项目结构

```
.
├── src/
│   ├── app.js           # CLI 应用程序入口（用户交互）
│   └── cart.js          # 购物车核心业务逻辑
├── tests/
│   └── cart.test.js     # 所有单元测试（32个测试用例）
├── package.json         # 项目配置
├── vitest.config.js     # Vitest 配置
└── README.md           # 项目文档
```

## 功能特性

### 核心功能
- ✅ 浏览产品列表
- ✅ 添加商品到购物车
- ✅ 查看购物车内容
- ✅ 从购物车移除商品
- ✅ 计算购物车总价
- ✅ 结账流程（减少库存，清空购物车）

### 测试覆盖（32个测试）
1. **添加商品测试** - 单个、多个、重复商品
2. **错误处理** - 不存在的产品、无效数量、库存不足
3. **总价计算** - 单个商品、多个商品、小数价格
4. **购物车状态** - 空购物车检查、清空操作
5. **商品移除** - 移除存在/不存在的商品
6. **结账流程** - 空购物车防护、库存扣除、交易确认
7. **方法链式调用** - 支持流畅的 API 调用

## 核心代码讲解

### ShoppingCart 类 (src/cart.js)

```javascript
class ShoppingCart {
  // 1. 添加商品到购物车
  addItem(product, quantity)
  
  // 2. 从购物车移除商品
  removeItem(productId)
  
  // 3. 获取购物车总价
  getTotal()
  
  // 4. 检查购物车是否为空
  isEmpty()
  
  // 5. 获取购物车中的商品列表
  getItems()
  
  // 6. 清空购物车
  clear()
  
  // 7. 结账（计算总价，扣除库存）
  checkout(products)
}
```

### 关键业务规则

#### 添加商品 (addItem)
- 检查产品是否存在
- 检查数量是否大于0
- 检查库存是否充足
- 如果产品已在购物车中，增加数量
- 如果是新产品，添加到购物车
- 支持方法链式调用

```javascript
// 示例
cart.addItem(product, 2)  // 添加2个产品
```

#### 结账流程 (checkout)
- 防止空购物车结账
- 验证所有商品仍在库存中
- 验证库存数量足够
- 扣除每个商品的库存
- 返回交易信息
- 清空购物车

```javascript
// 示例
try {
  const result = cart.checkout(products)
  console.log(`总价: $${result.total}`)
  console.log(`已购买: ${result.itemsCount} 种商品`)
} catch (error) {
  console.log(`结账失败: ${error.message}`)
}
```

## 使用示例

### CLI 交互流程

1. **启动程序**
   ```bash
   npm start
   ```

2. **菜单选项**
   ```
   1. Add item to cart      - 添加商品
   2. View cart            - 查看购物车
   3. Remove item          - 移除商品
   4. Checkout             - 结账
   5. Exit                 - 退出
   ```

3. **添加商品流程**
   - 输入产品ID
   - 输入数量
   - 系统验证库存
   - 添加到购物车或显示错误

4. **结账流程**
   - 显示购物车内容和总价
   - 确认结账
   - 库存自动扣除
   - 购物车清空

## 错误处理

系统会捕获并显示以下错误：

| 错误类型 | 示例消息 |
|---------|--------|
| 产品不存在 | "Product not found" |
| 无效数量 | "Quantity must be greater than 0" |
| 库存不足 | "Only 5 items available" |
| 空购物车结账 | "Cannot checkout with an empty cart" |

## 测试示例

### 运行所有测试
```bash
npm test
```

### 查看测试结果
```
✓ tests/cart.test.js (32 tests)
  ✓ ShoppingCart
    ✓ Adding items to cart
      ✓ should add a single item to cart
      ✓ should add multiple different items to cart
      ✓ should increase quantity if item already in cart
      ...
```

### 在代码中运行测试
所有测试都在 `tests/cart.test.js` 中定义，使用 Vitest 框架运行。

## 技术栈

- **Node.js** - 运行时环境
- **readline** - 命令行输入/输出
- **Vitest** - 单元测试框架
- **ES6 Modules** - 现代 JavaScript 模块系统

## 学习要点

1. **类设计** - ShoppingCart 类的设计和方法组织
2. **错误处理** - try/catch 和自定义错误消息
3. **数据验证** - 在操作前验证数据
4. **状态管理** - 管理购物车的状态变化
5. **单元测试** - 用 Vitest 编写全面的测试
6. **CLI 交互** - 使用 readline 模块处理用户输入

## 假设说明

根据作业要求，做出了以下合理假设：

1. **价格精度** - 使用浮点数表示价格，结果显示保留2位小数
2. **库存管理** - 库存在结账时从全局产品列表中扣除
3. **购物车持久化** - 购物车仅在内存中存储，程序退出后不保存
4. **用户输入** - 用户输入的所有数值都经过 parseInt 转换
5. **重复商品** - 同一商品多次添加会增加数量而不是创建新条目

## 下一步改进

如果需要扩展这个项目，可以考虑：

- [ ] 添加文件系统数据持久化
- [ ] 实现用户账户系统
- [ ] 添加优惠券/折扣功能
- [ ] 实现订单历史
- [ ] 添加产品搜索和筛选
- [ ] 使用数据库存储产品信息

---

祝你好运！如有任何问题，请参考代码中的注释或测试用例。

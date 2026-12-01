# 命令行购物车系统 - 解决方案设计文档

**作者**：学生  
**日期**：2026-10-10  
**课程**：BTH012  
**作业**：命令行购物车系统 (Assignment 1 - Part A)

---

## 1. 项目概述

本项目是一个基于 Node.js 的命令行（CLI）购物车系统。用户通过命令行界面与应用交互，可以浏览产品、添加/移除商品、查看购物车、计算总价，并完成结账流程。

**关键约束**：
- 仅使用 Node.js 内置模块和作业提供的依赖包
- 代码结构便于单元测试
- 使用 Vitest 编写全面的单元测试

---

## 2. 测试规范

### 2.1 测试分类结构

#### 2.1.1 添加商品到购物车 (Adding Items to Cart)

| 测试名称 | 描述 | 预期结果 |
|---------|------|--------|
| 添加单个商品 | 向空购物车添加一个商品 | 购物车包含1个商品，quantity=1，totalPrice正确 |
| 添加多个不同商品 | 向购物车依次添加多个不同的商品 | 购物车包含所有商品，每个商品quantity正确 |
| 增加已有商品数量 | 向购物车添加已存在的商品 | 同一商品的quantity累加，不创建重复条目 |
| 更新商品总价 | 添加商品时更新totalPrice | totalPrice = quantity × price，计算正确 |

#### 2.1.2 产品验证 (Product Validation)

| 测试名称 | 描述 | 预期结果 |
|---------|------|--------|
| 添加不存在的产品 | 尝试添加null或undefined的产品 | 抛出错误："Product not found" |
| 添加undefined产品 | 产品参数为undefined | 抛出错误："Product not found" |

#### 2.1.3 数量验证 (Quantity Validation)

| 测试名称 | 描述 | 预期结果 |
|---------|------|--------|
| 添加零数量 | quantity = 0 | 抛出错误："Quantity must be greater than 0" |
| 添加负数数量 | quantity < 0 | 抛出错误："Quantity must be greater than 0" |
| 超过可用库存 | 第一次添加超过库存的数量 | 抛出错误："Only X items available" |
| 累计超过可用库存 | 多次添加，总数超过库存 | 抛出错误："Only X items available total" |
| 库存为零的商品 | 尝试添加库存为0的商品 | 抛出错误："Only 0 items available" |

#### 2.1.4 购物车总价计算 (Cart Total Calculation)

| 测试名称 | 描述 | 预期结果 |
|---------|------|--------|
| 单个商品总价 | 购物车只有一个商品 | getTotal() 返回该商品的totalPrice |
| 单个商品多数量 | 购物车有一个商品，数量>1 | getTotal() 返回 quantity × price |
| 多个不同商品 | 购物车有多个不同的商品 | getTotal() 返回所有商品totalPrice之和 |
| 空购物车总价 | 购物车未添加任何商品 | getTotal() 返回 0 |
| 小数价格计算 | 商品价格包含小数点 | getTotal() 精确计算，保留浮点数精度 |

#### 2.1.5 购物车状态检查 (Cart Status Checks)

| 测试名称 | 描述 | 预期结果 |
|---------|------|--------|
| 空购物车检查 | 新建购物车调用isEmpty() | 返回 true |
| 非空购物车检查 | 添加商品后调用isEmpty() | 返回 false |
| 清空购物车后检查 | 清空购物车后调用isEmpty() | 返回 true |

#### 2.1.6 商品移除 (Removing Items)

| 测试名称 | 描述 | 预期结果 |
|---------|------|--------|
| 移除存在的商品 | 从购物车移除已存在的商品 | 商品从购物车中删除，其他商品保留 |
| 移除不存在的商品 | 尝试移除不存在的商品 | 不抛出错误，购物车内容不变 |

#### 2.1.7 结账流程 (Checkout Process)

| 测试名称 | 描述 | 预期结果 |
|---------|------|--------|
| 空购物车结账 | 购物车为空时调用checkout() | 抛出错误："Cannot checkout with an empty cart" |
| 结账返回总价 | 结账时返回的金额 | 返回对象包含total字段，值为购物车总价 |
| 结账扣除库存 | 结账后检查产品库存 | 每个产品的quantityAvailable减少相应数量 |
| 结账清空购物车 | 结账后检查购物车 | 购物车被清空，isEmpty()返回true |
| 结账返回更新的产品 | 结账返回的结果 | 返回对象包含updatedProducts数组和itemsCount |
| 产品库存不足 | 结账前库存被减少，导致不足 | 抛出错误："Insufficient stock for..." |
| 产品不存在 | 结账时产品从库存中消失 | 抛出错误："Product...not found in inventory" |
| 多个商品结账 | 购物车包含多个不同商品 | 所有商品库存都正确扣除，总价正确 |

#### 2.1.8 方法链式调用 (Method Chaining)

| 测试名称 | 描述 | 预期结果 |
|---------|------|--------|
| addItem链式调用 | 连续调用addItem() | 每个addItem()返回this，支持链式调用 |
| removeItem链式调用 | 连续调用removeItem() | 每个removeItem()返回this，支持链式调用 |
| clear链式调用 | 调用clear()返回值 | clear()返回this，支持链式调用 |

**测试总数**：32个测试用例

---

## 3. 程序设计

### 3.1 架构设计

采用**分层架构**，将应用分为两层：

```
┌─────────────────────────────────┐
│   CLI Layer (src/app.js)         │
│   - 用户交互                      │
│   - 菜单显示                      │
│   - 输入处理                      │
└──────────────┬────────────────────┘
               │ 使用
               ↓
┌─────────────────────────────────┐
│   Business Logic Layer           │
│   (src/cart.js)                  │
│   - 购物车类                      │
│   - 商品管理                      │
│   - 价格计算                      │
│   - 结账逻辑                      │
└─────────────────────────────────┘
```

**设计好处**：
- 业务逻辑与用户界面分离
- 便于单元测试（可独立测试业务逻辑）
- 易于扩展和维护
- 支持代码复用

### 3.2 ShoppingCart 类设计

#### 3.2.1 类属性

```javascript
class ShoppingCart {
  // 属性
  items: Array  // 存储购物车中的商品
                // 每个元素结构: {
                //   productId: number,
                //   name: string,
                //   price: number,
                //   quantity: number,
                //   totalPrice: number
                // }
}
```

#### 3.2.2 类方法规范

##### addItem(product, quantity)
- **功能**：向购物车添加商品
- **参数**：
  - `product` (Object)：产品对象，必须包含 id, name, price, quantityAvailable 属性
  - `quantity` (number)：要添加的数量
- **返回值**：(ShoppingCart) 返回this，支持链式调用
- **职责**：
  1. 验证product是否存在（不为null/undefined）
  2. 验证quantity是否大于0
  3. 验证quantity不超过product.quantityAvailable
  4. 检查购物车中是否已有该产品
  5. 如果已有，增加quantity并更新totalPrice
  6. 如果没有，创建新的购物车项目并添加到items数组
  7. 返回this支持链式调用
- **异常**：
  - "Product not found" - 当product为null/undefined
  - "Quantity must be greater than 0" - 当quantity ≤ 0
  - "Only X items available" - 当quantity超过可用库存
  - "Only X items available total" - 当累计quantity超过可用库存

##### removeItem(productId)
- **功能**：从购物车移除指定商品
- **参数**：
  - `productId` (number)：要移除的产品ID
- **返回值**：(ShoppingCart) 返回this，支持链式调用
- **职责**：
  1. 从items数组中删除productId匹配的商品
  2. 如果商品不存在，不进行任何操作（不抛出错误）
  3. 返回this支持链式调用
- **异常**：无

##### getTotal()
- **功能**：计算购物车中所有商品的总价
- **参数**：无
- **返回值**：(number) 总价，精确到浮点数
- **职责**：
  1. 遍历items数组
  2. 累加所有商品的totalPrice
  3. 返回最终总和
- **异常**：无

##### isEmpty()
- **功能**：检查购物车是否为空
- **参数**：无
- **返回值**：(boolean) true表示空，false表示非空
- **职责**：
  1. 检查items数组长度
  2. 返回 items.length === 0 的结果
- **异常**：无

##### getItems()
- **功能**：获取购物车中的所有商品列表
- **参数**：无
- **返回值**：(Array) items数组的副本或引用
- **职责**：
  1. 返回当前购物车中的所有商品
  2. 每个商品包含：productId, name, price, quantity, totalPrice
- **异常**：无

##### clear()
- **功能**：清空购物车中的所有商品
- **参数**：无
- **返回值**：(ShoppingCart) 返回this，支持链式调用
- **职责**：
  1. 清空items数组
  2. 返回this支持链式调用
- **异常**：无

##### checkout(products)
- **功能**：完成结账流程，计算总价并扣除库存
- **参数**：
  - `products` (Array)：全局产品列表，用于验证和扣除库存
- **返回值**：(Object) 返回结账结果，结构如下：
  ```javascript
  {
    total: number,              // 交易总金额
    itemsCount: number,         // 购买的商品种类数
    updatedProducts: Array      // 库存被扣除后的产品列表
  }
  ```
- **职责**：
  1. 检查购物车是否为空（不为空才能结账）
  2. 计算购物车总价
  3. 验证每个购物车商品是否仍存在于products中
  4. 验证每个商品的库存是否充足
  5. 从products中扣除对应的库存数量
  6. 收集所有库存被更新的产品
  7. 清空购物车
  8. 返回结账结果
- **异常**：
  - "Cannot checkout with an empty cart" - 当购物车为空
  - "Product X not found in inventory" - 当购物车商品在products中不存在
  - "Insufficient stock for X" - 当商品库存不足

### 3.3 产品数据结构

```javascript
{
  id: number,                    // 唯一标识符，从1开始
  name: string,                  // 产品名称
  description: string,           // 产品描述
  price: number,                 // 产品价格（支持小数）
  quantityAvailable: number      // 当前库存数量
}
```

**初始产品列表**：至少包含5个产品，用于演示和测试

### 3.4 CLI应用设计 (src/app.js)

#### 3.4.1 主要函数

##### displayProducts()
- **功能**：在命令行显示所有可用产品
- **显示内容**：
  - 产品ID
  - 产品名称
  - 产品价格
  - 产品描述
  - 库存状态（库存数量或"缺货"）
- **职责**：格式化产品信息并输出到控制台

##### displayCart()
- **功能**：显示当前购物车内容和总价
- **显示内容**：
  - 每个商品名称、数量和小计价格
  - 购物车总价
  - 如果购物车为空，显示提示信息
- **职责**：格式化购物车信息并输出到控制台

##### askForAction()
- **功能**：显示主菜单并等待用户选择
- **菜单选项**：
  1. Add item to cart（添加商品）
  2. View cart（查看购物车）
  3. Remove item from cart（移除商品）
  4. Checkout（结账）
  5. Exit（退出）
- **职责**：
  1. 显示菜单选项
  2. 等待用户输入选择
  3. 根据选择调用相应的处理函数

##### askForProduct()
- **功能**：询问用户要添加的产品ID和数量
- **流程**：
  1. 显示产品列表和购物车
  2. 询问用户输入产品ID
  3. 验证产品是否存在
  4. 询问用户输入数量
  5. 调用cart.addItem()添加商品
  6. 显示成功或错误信息
  7. 返回主菜单
- **错误处理**：
  - 产品ID无效时，重新询问
  - 添加商品失败时，显示错误信息并重新询问

##### askForRemoval()
- **功能**：询问用户要移除的商品
- **流程**：
  1. 显示购物车内容
  2. 如果购物车为空，返回主菜单
  3. 显示购物车中的商品列表
  4. 询问用户输入要移除的产品ID
  5. 调用cart.removeItem()移除商品
  6. 显示成功信息
  7. 返回主菜单
- **错误处理**：
  - 商品ID无效时，重新询问

##### processCheckout()
- **功能**：处理结账流程
- **流程**：
  1. 显示购物车内容
  2. 如果购物车为空，提示错误并返回主菜单
  3. 确认用户是否确实要结账
  4. 调用cart.checkout(products)
  5. 显示结账成功信息（总价、商品数）
  6. 返回主菜单
- **错误处理**：
  - 结账失败时，显示错误信息并返回主菜单

#### 3.4.2 全局变量

```javascript
const products = [...]  // 产品列表
const cart = new ShoppingCart()  // 购物车实例
const rl = readline.createInterface(...)  // readline接口
```

#### 3.4.3 应用流程

```
启动应用
  ↓
显示菜单 (askForAction)
  ↓
  ├→ 选择1: 添加商品 (askForProduct)
  │   ├→ 显示产品列表
  │   ├→ 输入产品ID
  │   ├→ 输入数量
  │   ├→ 调用cart.addItem()
  │   └→ 返回主菜单
  │
  ├→ 选择2: 查看购物车 (displayCart)
  │   ├→ 显示购物车内容
  │   ├→ 显示总价
  │   └→ 返回主菜单
  │
  ├→ 选择3: 移除商品 (askForRemoval)
  │   ├→ 显示购物车
  │   ├→ 输入产品ID
  │   ├→ 调用cart.removeItem()
  │   └→ 返回主菜单
  │
  ├→ 选择4: 结账 (processCheckout)
  │   ├→ 显示购物车
  │   ├→ 确认结账
  │   ├→ 调用cart.checkout()
  │   ├→ 显示结账结果
  │   └→ 返回主菜单
  │
  └→ 选择5: 退出
      └→ 关闭应用
```

---

## 4. 实现策略

### 4.1 开发顺序

1. **第一阶段**：实现ShoppingCart类
   - 实现所有方法
   - 确保所有方法符合规范

2. **第二阶段**：编写单元测试
   - 为每个方法编写测试
   - 测试所有成功场景
   - 测试所有错误场景

3. **第三阶段**：实现CLI应用
   - 实现菜单系统
   - 实现用户交互
   - 集成ShoppingCart类

4. **第四阶段**：测试和调试
   - 运行所有测试
   - 手动测试应用
   - 修复任何问题

### 4.2 错误处理策略

| 错误类型 | 处理方式 | 用户提示 |
|---------|--------|--------|
| 无效产品 | throw Error | ❌ Product not found |
| 无效数量 | throw Error | ❌ Quantity must be greater than 0 |
| 库存不足 | throw Error | ❌ Only X items available |
| 空购物车结账 | throw Error | ❌ Cannot checkout with an empty cart |
| 无效输入 | try-catch | ❌ Invalid input message |

### 4.3 测试驱动开发(TDD)流程

1. **编写测试** - 先写失败的测试
2. **最少实现** - 编写最少代码让测试通过
3. **重构改进** - 优化代码保持测试通过
4. **重复** - 继续下一个功能

---

## 5. 数据流示例

### 5.1 添加商品流程

```
用户输入: 产品ID=1, 数量=2
  ↓
askForProduct() 获取输入
  ↓
找到产品对象 {id:1, name:'Laptop', price:1000, quantityAvailable:5}
  ↓
调用 cart.addItem(product, 2)
  ↓
ShoppingCart验证:
  ├─ product != null? ✓
  ├─ quantity > 0? ✓
  └─ quantity <= quantityAvailable? ✓
  ↓
将商品添加到items数组:
  {productId:1, name:'Laptop', price:1000, quantity:2, totalPrice:2000}
  ↓
返回this（用于链式调用）
  ↓
askForProduct() 显示成功信息
  ↓
askForAction() 返回菜单
```

### 5.2 结账流程

```
用户选择结账
  ↓
processCheckout() 显示购物车
  ↓
用户确认结账
  ↓
调用 cart.checkout(products)
  ↓
ShoppingCart验证:
  ├─ !isEmpty()? ✓
  ├─ 每个商品在products中存在? ✓
  └─ 每个商品库存充足? ✓
  ↓
扣除库存:
  products[0].quantityAvailable -= 2  (从5变为3)
  ↓
计算总价:
  total = 2000 (2 × 1000)
  ↓
清空购物车
  ↓
返回结果对象:
  {total: 2000, itemsCount: 1, updatedProducts: [...]}
  ↓
processCheckout() 显示结账成功信息
  ↓
askForAction() 返回菜单
```

---

## 6. 设计决策说明

### 6.1 为什么分离业务逻辑和UI？

- **可测试性**：可以独立测试业务逻辑，无需模拟用户交互
- **可维护性**：修改UI时不影响业务逻辑
- **可复用性**：业务逻辑可用于Web、移动应用等

### 6.2 为什么使用类而不是函数？

- **状态管理**：更好地管理购物车的状态
- **方法组织**：相关方法在一起，更清晰
- **链式调用**：支持fluent API，更优雅
- **易于扩展**：可轻松添加新方法

### 6.3 为什么不直接修改原始产品对象的数量？

- **数据安全**：原始产品列表保持完整，不被污染
- **可重复使用**：同一产品列表可用于多个购物车
- **便于测试**：可轻松重置产品列表到初始状态

### 6.4 为什么checkout()需要产品列表参数？

- **灵活性**：可处理产品列表变化
- **验证**：确保结账时商品仍然存在
- **真实场景**：模拟真实购物流程中库存检查

---

## 7. 技术选择

| 技术 | 选择 | 原因 |
|------|------|------|
| 语言 | JavaScript (Node.js) | 作业要求 |
| 模块系统 | ES6 Modules | 现代标准 |
| CLI交互 | readline | Node.js内置 |
| 测试框架 | Vitest | 快速、现代、易用 |
| 类 | ES6 Class | 清晰的语法和语义 |

---

## 8. 假设和限制

### 8.1 假设

1. **单用户场景**：应用仅支持单个购物车
2. **内存存储**：所有数据存储在内存中，程序退出后丢失
3. **同步操作**：所有操作都是同步的，无异步操作
4. **有效输入**：用户输入使用parseInt()转换为数字
5. **库存实时性**：库存在结账时一次性扣除

### 8.2 限制

1. **无持久化**：数据不保存到文件或数据库
2. **无用户账户**：不支持多个用户
3. **无订单历史**：结账后无法查看历史订单
4. **无支付处理**：不涉及真实支付

---

## 总结

本设计文档完整地规范了：
- ✅ 32个测试用例的详细规范
- ✅ ShoppingCart类的所有方法设计
- ✅ CLI应用的交互流程
- ✅ 数据结构和流程
- ✅ 错误处理策略
- ✅ 技术选择理由

该设计支持：
- ✅ 清晰的分层架构
- ✅ 完整的测试覆盖
- ✅ 优雅的用户交互
- ✅ 健壮的错误处理

---

**文档版本**：v1.0  
**状态**：待审查  
**最后修改**：2026-10-10

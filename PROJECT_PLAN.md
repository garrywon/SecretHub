# 个人数据存储应用 - 项目规划文档

## 一、项目概述

**项目名称**：DataVault（待定）

**核心功能**：
- 密码存储与管理
- 自定义记录（文本/结构化表单）
- 跨设备访问（Web PWA）
- 本地加密存储

**目标用户**：个人及朋友间分享使用

> **重要说明**：本应用为单机版设计，各用户数据完全隔离，独立存储在各自的浏览器中。如需共享数据（如共享 WiFi 密码），需后续版本引入后端服务。

---

## 二、技术架构

### 2.1 技术栈

| 层级 | 技术选型 | 说明 |
|------|---------|------|
| 前端框架 | Vue 3 + TypeScript | 现代化、易维护 |
| 构建工具 | Vite | 快速开发体验 |
| UI 组件 | Naive UI / Ant Design Vue | 好看、好用 |
| 状态管理 | Pinia | Vue 官方推荐 |
| 本地存储 | Dexie.js (IndexedDB) | 封装 IndexedDB，操作简单 |
| 加密库 | CryptoJS | PBKDF2 + AES-256 |
| PWA | vite-plugin-pwa | 一键生成 Service Worker |
| 移动端 | Capacitor | 打包成 iOS 应用（可选） |
| 富文本编辑器 | Quill / Tiptap | 食谱编辑 |

### 2.2 项目结构

```
src/
├── assets/                 # 静态资源
├── components/             # 公共组件
│   ├── PasswordCard.vue   # 密码卡片
│   ├── RecordItem.vue     # 记录项
│   └── ...
├── views/                 # 页面
│   ├── Home.vue           # 首页
│   ├── Passwords.vue      # 密码列表
│   ├── PasswordDetail.vue # 密码详情
│   ├── Records.vue        # 自定义记录
│   ├── RecordDetail.vue   # 记录详情
│   ├── AddPassword.vue    # 添加/编辑密码
│   ├── AddRecord.vue      # 添加/编辑记录
│   ├── Setup.vue          # 首次设置主密码
│   ├── Unlock.vue         # 解锁页面
│   ├── Settings.vue       # 设置
│   ├── menu/             # 菜单功能模块
│   │   ├── Ingredients.vue  # 原材料管理
│   │   ├── Dishes.vue        # 菜品管理
│   │   ├── Recipes.vue       # 食谱管理
│   │   ├── OrderDish.vue     # 点菜
│   │   ├── Menu.vue          # 生成菜单
│   │   ├── History.vue       # 历史记录
│   │   └── Statistics.vue    # 数据统计
│   └── ...
├── stores/                # Pinia 状态管理
│   ├── auth.ts            # 认证状态
│   ├── passwords.ts       # 密码数据
│   ├── records.ts         # 记录数据
│   └── menu.ts            # 菜单数据
├── db/                    # 数据层
│   └── index.ts           # Dexie 数据库配置
├── utils/                 # 工具函数
│   ├── crypto.ts          # PBKDF2 + AES-256 加密/解密
│   ├── memory.ts          # 内存安全管理
│   └── backup.ts          # 导入/导出（跨平台抽象）
├── router/                # 路由配置
├── App.vue
└── main.ts
```

---

## 三、数据模型设计

### 3.1 密码 (Password)

```typescript
interface Password {
  id: string;              // UUID
  title: string;           // 标题（明文存储，支持索引）
  username: string;        // 账号（明文存储，支持搜索）
  password: string;        // 密码（AES-256 加密存储）
  url?: string;            // 网站URL（明文）
  email?: string;          // 邮箱（明文）
  phone?: string;          // 手机号（明文）
  category?: string;       // 分类（明文存储，支持索引）
  tags: string[];          // 标签
  icon?: string;           // 图标（emoji或URL）
  favorite: boolean;       // 是否收藏（明文存储，支持索引）
  notes?: string;          // 备注（AES-256 加密存储）
  createdAt: number;       // 创建时间
  updatedAt: number;       // 更新时间
}
```

> **设计原则**：仅对敏感字段（password、notes）加密，其他字段明文存储以支持搜索功能。

### 3.2 自定义记录 (Record)

```typescript
interface Record {
  id: string;
  title: string;           // 标题（明文存储）
  type: 'text' | 'form';   // 类型：文本 或 表单
  content?: string;        // 富文本内容（AES-256 加密）
  fields?: Field[];        // 自定义字段（AES-256 加密）
  tags: string[];
  favorite: boolean;
  createdAt: number;
  updatedAt: number;
}

interface Field {
  key: string;             // 字段标识
  label: string;          // 字段名
  value: string;          // 值
  type: 'text' | 'password' | 'number' | 'date' | 'select';
  options?: string[];      // select类型的选项
}
```

### 3.3 设置 (Settings)

```typescript
interface Settings {
  salt: string;            // PBKDF2 盐值（随机生成）
  verifyHash: string;     // 校验哈希：SHA256(主密码 + 固定盐)
  iterations: number;      // PBKDF2 迭代次数（默认 10000+）
  biometricEnabled: boolean;  // 是否启用生物识别
  biometricKey?: string;  // 加密后的主密钥（用于生物识别解锁）
  theme: 'light' | 'dark' | 'auto';
  autoLockMinutes: number; // 自动锁定时间
  storageUsed?: number;    // 已用存储空间（字节）
  storageLimit?: number;   // 存储空间限制（Safari PWA: 500MB）
  createdAt: number;
  updatedAt: number;
}
```

### 3.4 原材料 (Ingredient)

```typescript
interface Ingredient {
  id: string;
  name: string;           // 原材料名称
  category: string;       // 分类：蔬菜/肉类/海鲜/调味品/主食
  unit: string;           // 常用单位：克/ml/个/杯/把
  defaultAmount: number;  // 默认用量
  notes?: string;         // 备注
  createdAt: number;
}
```

### 3.5 菜品 (Dish)

```typescript
interface Dish {
  id: string;
  name: string;           // 菜品名称
  category: string;       // 分类：热菜/凉菜/汤/主食/甜点
  image?: string;         // 图片（Base64 或 URL）
  description?: string;   // 描述
  recipeId?: string;      // 关联食谱
  ingredients: DishIngredient[];  // 所需原材料
  tags: string[];
  rating: number;          // 星级 1-5
  ratingHistory: RatingRecord[];  // 历史评分
  status: 'pending' | 'cooking' | 'completed';  // 制作状态
  completedAt?: number;   // 完成时间
  favorite: boolean;
  createdAt: number;
  updatedAt: number;
}

interface DishIngredient {
  ingredientId: string;  // 关联原材料
  amount: number;         // 用量
  unit: string;           // 单位
}

interface RatingRecord {
  date: number;
  rating: number;
}
```

### 3.6 食谱 (Recipe)

```typescript
interface Recipe {
  id: string;
  dishId: string;         // 关联菜品
  steps: RecipeStep[];    // 烹饪步骤
  cookingTime: number;   // 烹饪时间（分钟）
  difficulty: '简单' | '中等' | '困难';
  servings: number;       // 份数
  tips?: string;          // 小贴士
  createdAt: number;
}

interface RecipeStep {
  order: number;          // 步骤序号
  content: string;       // 步骤描述
  duration?: number;      // 本步骤耗时
  image?: string;         // 步骤图
}
```

### 3.7 菜单 (Menu)

```typescript
interface Menu {
  id: string;
  name: string;           // 菜单名称，如"周末家宴"
  date: number;           // 计划日期
  dishes: MenuDish[];     // 选中的菜品
  status: 'planned' | 'completed' | 'cancelled';
  completedAt?: number;
  createdAt: number;
}

interface MenuDish {
  dishId: string;
  servings: number;        // 份数（可调整）
}
```

### 3.8 菜单历史 (MenuHistory)

```typescript
interface MenuHistory {
  id: string;
  menuId: string;         // 关联菜单
  date: number;           // 实际用餐日期
  dishes: MenuDish[];    // 菜品列表
  status: 'planned' | 'completed' | 'cancelled';
  completedAt?: number;
  createdAt: number;
}
```

### 3.9 数据统计 (Statistics)

```typescript
interface Statistics {
  totalDishes: number;           // 已做菜品总数
  categoryBreakdown: Record<string, number>;  // 分类统计
  monthlyStats: MonthlyStat[];   // 月度统计
  favoriteDishes: Dish[];       // 最常做的菜
  completionRate: number;       // 完成率
}

interface MonthlyStat {
  month: string;  // 2026-04
  count: number;
  completed: number;
}

---

## 四、安全架构（核心重点）

### 4.1 加密流程

```
┌─────────────────────────────────────────────────────────────┐
│                        注册/修改主密码                        │
├─────────────────────────────────────────────────────────────┤
│  1. 生成随机盐 salt（128位）                                │
│  2. PBKDF2(主密码, salt, 10000次) → 256位密钥 key          │
│  3. SHA256(主密码 + 固定校验盐) → verifyHash 存入 Settings  │
│  4. 用 key 加密现有数据                                     │
└─────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────┐
│                          登录验证                            │
├─────────────────────────────────────────────────────────────┤
│  1. 输入主密码                                              │
│  2. SHA256(输入值 + 固定校验盐) → 与 verifyHash 比对        │
│  3. 验证通过 → PBKDF2派生密钥 → 解密数据                   │
│  4. 验证失败 → 提示错误，不执行解密                         │
└─────────────────────────────────────────────────────────────┘
```

### 4.2 utils/crypto.ts 核心实现

```typescript
import CryptoJS from 'crypto-js';

const FIXED_SALT = 'DataVault_2024';  // 固定校验盐
const DEFAULT_ITERATIONS = 10000;

// 生成随机盐
export function generateSalt(): string {
  return CryptoJS.lib.WordArray.random(128/8).toString();
}

// 生成校验哈希（用于验证主密码是否正确）
export function generateVerifyHash(password: string, salt: string): string {
  return CryptoJS.SHA256(password + FIXED_SALT + salt).toString();
}

// PBKDF2 密钥派生
export function deriveKey(password: string, salt: string, iterations: number = DEFAULT_ITERATIONS): CryptoJS.lib.WordArray {
  return CryptoJS.PBKDF2(password, salt, {
    keySize: 256/32,
    iterations: iterations
  });
}

// AES-256 加密
export function encrypt(data: string, key: CryptoJS.lib.WordArray): string {
  return CryptoJS.AES.encrypt(data, key).toString();
}

// AES-256 解密
export function decrypt(ciphertext: string, key: CryptoJS.lib.WordArray): string {
  const bytes = CryptoJS.AES.decrypt(ciphertext, key);
  return bytes.toString(CryptoJS.enc.Utf8);
}
```

### 4.3 内存安全管理 (utils/memory.ts)

```typescript
import { shallowRef, readonly } from 'vue';

class MemoryManager {
  private sessionKey = shallowRef<CryptoJS.lib.WordArray | null>(null);
  private readonlyKey = readonly(sessionKey);

  // 解锁时设置密钥
  setSessionKey(key: CryptoJS.lib.WordArray) {
    this.sessionKey.value = key;
  }

  // 锁定时清除密钥
  clearSessionKey() {
    this.sessionKey.value = null;
  }

  // 获取密钥（仅内部使用）
  getKey(): CryptoJS.lib.WordArray | null {
    return this.sessionKey.value;
  }

  // 检查是否已解锁
  isUnlocked(): boolean {
    return this.sessionKey.value !== null;
  }
}

export const memoryManager = new MemoryManager();
```

### 4.4 生物识别绑定逻辑

```
┌─────────────────────────────────────────────────────────────┐
│                     生物识别 + 主密码绑定                     │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  首次开启生物识别：                                           │
│    1. 用户输入主密码验证通过                                  │
│    2. 生成 sessionKey                                        │
│    3. 用设备唯一标识加密 sessionKey → biometricKey          │
│    4. 保存 biometricKey 到 Storage                          │
│                                                              │
│  后续生物识别解锁：                                          │
│    1. 用户触发生物识别                                       │
│    2. 生物识别成功 → 读取 biometricKey                       │
│    3. 用设备标识解密 → 恢复 sessionKey                       │
│    4. App 进入已解锁状态                                     │
│                                                              │
│  ⚠️ 注意：生物识别仅用于解锁，不参与加解密运算                │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

> **⚠️ 重要警告**：忘记主密码 = 数据永久丢失，无法找回。请务必牢记主密码，并建议定期导出备份。

---

## 五、平台兼容性处理

### 5.1 iOS PWA 剪贴板兼容

```typescript
// utils/clipboard.ts

// 先复制再异步操作，避免 iOS Safari PWA 拦截
export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    // 方式1：直接同步复制（在用户手势回调中保证可用）
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    document.execCommand('copy');
    document.body.removeChild(textarea);
    return true;
  } catch {
    // 方式2：异步降级
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      return false;
    }
  }
}
```

### 5.2 文件系统抽象 (utils/backup.ts)

```typescript
import { Capacitor } from '@capacitor/core';
import { Filesystem } from '@capacitor/filesystem';

export async function exportData(data: string, filename: string): Promise<void> {
  if (Capacitor.isNativePlatform()) {
    // Capacitor App 模式
    await Filesystem.writeFile({
      path: filename,
      data: data,
      directory: Directory.Documents
    });
  } else {
    // Web PWA 模式
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }
}

export async function importData(): Promise<string | null> {
  return new Promise((resolve) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = async (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (file) {
        const text = await file.text();
        resolve(text);
      } else {
        resolve(null);
      }
    };
    input.click();
  });
}
```

### 5.3 存储空间监控

```typescript
// 在 Settings 页面显示存储用量
export async function getStorageUsage(): Promise<{ used: number; limit: number }> {
  if ('storage' in navigator && 'estimate' in navigator.storage) {
    const estimate = await navigator.storage.estimate();
    return {
      used: estimate.usage || 0,
      limit: estimate.quota || 500 * 1024 * 1024  // Safari PWA 默认 500MB
    };
  }
  return { used: 0, limit: 500 * 1024 * 1024 };
}
```

---

## 六、核心功能模块

### 6.1 认证模块
- **首次使用**：设置主密码（必须包含长度提示）
- **登录验证**：校验哈希验证主密码
- **生物识别**：Face ID / Touch ID 解锁（仅解锁状态）
- **自动锁定**：超时自动锁定 + 销毁内存密钥
- **⚠️ 主密码警告**：在设置页面醒目位置提示数据无法恢复

### 6.2 密码管理
- 列表展示（支持搜索、筛选、排序）
- 添加/编辑/删除密码
- 复制账号/密码（使用剪贴板兼容方案）
- 密码显示/隐藏切换
- 收藏功能
- 分类管理（自定义分类）

### 6.3 自定义记录
- 创建自定义表单模板
- 添加/编辑/删除记录
- 支持富文本编辑
- 字段类型：文本、密码、数字、日期、下拉选择

### 6.4 数据安全
- PBKDF2 密钥派生（防彩虹表攻击）
- AES-256 加密敏感数据
- 校验哈希验证主密码（避免错误解密）
- 内存密钥管理（锁定时清除）
- 敏感字段解密仅在需要时单条解密

### 6.5 导入/导出
- 导出 JSON 备份（可选加密）
- 导入 JSON 恢复
- 存储空间监控

### 6.6 菜单功能模块

#### 6.6.1 原材料管理
- 添加/编辑/删除原材料
- 分类管理（蔬菜/肉类/海鲜/调味品/主食）
- 搜索功能

#### 6.6.2 菜品管理
- 添加/编辑/删除菜品
- 关联原材料（指定用量和单位）
- 关联食谱
- 菜品分类（热菜/凉菜/汤/主食/甜点）
- 星级评分（1-5星）
- 制作状态（未开始/制作中/已完成）
- 记录完成时间
- 收藏功能
- 搜索/筛选（按分类、状态、星級）

#### 6.6.3 食谱管理
- 添加/编辑/食谱
- 关联菜品
- 步骤编辑（序号 + 描述 + 耗时）
- 设置烹饪时间、难度、份数
- 小贴士

#### 6.6.4 点菜
- 从菜品列表选择今日菜品
- 显示历史点过的菜（便于快速选择）
- 调整每道菜的份数
- 显示预计烹饪时间

#### 6.6.5 生成菜单
- 购物清单（自动汇总所有原材料及用量）
- 用餐计划（日期 + 菜品安排）
- 完整菜谱（步骤 + 用量 + 技巧）
- 标记完成
- 记录完成时间

#### 6.6.6 历史记录
- 按日期查看点菜历史
- 按月筛选
- 重新生成历史菜单

#### 6.6.7 数据统计
- 已做菜品总数
- 分类统计（各类型菜品数量）
- 月度/年度汇总
- 最常做的菜（排行榜）
- 完成率统计
- 完成率 = 已完成菜品 / 计划菜品

---

## 七、实现流程

### 阶段零：安全模块优先（预计 1-2 天）⭐ 关键路径
1. 实现 utils/crypto.ts（PBKDF2 + AES-256 + 校验哈希）
2. 实现 utils/memory.ts（内存安全管理）
3. 实现基础加密/解密流程测试
4. **必须验证**：错误密码无法解密、正确密码正常解密

### 阶段一：认证模块（预计 1 天）
1. 主密码设置页面（含警告提示）
2. 登录验证页面（校验哈希）
3. 生物识别集成（Capacitor Biometric）
4. 自动锁定逻辑

### 阶段二：基础搭建（预计 1 天）
1. 初始化 Vue 3 + TypeScript + Vite 项目
2. 配置 PWA 插件
3. 配置路由
4. 配置 Pinia
5. 配置 Dexie.js 数据库

### 阶段三：密码管理（预计 2-3 天）
1. 密码列表页面
2. 添加/编辑密码页面
3. 密码详情页面
4. 搜索/筛选/排序
5. 分类和标签功能

### 阶段四：自定义记录（预计 2-3 天）
1. 记录列表页面
2. 表单模板管理
3. 添加/编辑记录页面
4. 富文本编辑器集成

### 阶段五：菜单功能（预计 3-4 天）
1. 原材料管理页面
2. 菜品管理页面（含星级、状态）
3. 食谱管理页面
4. 点菜页面
5. 生成菜单页面
6. 历史记录页面
7. 数据统计页面
8. 购物清单生成逻辑

### 阶段六：完善与优化（预计 1-2 天）
1. 导入/导出功能（含跨平台抽象）
2. 深色模式
3. 响应式布局优化
4. 存储空间监控

### 阶段七：部署与分发（预计 1 天）
1. 部署到 Vercel
2. 测试 PWA 安装（iOS Safari 重点测试）
3. **测试重点**：剪贴板功能、后台锁定行为
4. 配置 Capacitor（可选，PWA 稳定后再引入）

---

## 八、依赖包清单

```json
{
  "dependencies": {
    "vue": "^3.4",
    "vue-router": "^4.2",
    "pinia": "^2.1",
    "dexie": "^4.0",
    "crypto-js": "^4.2",
    "@capacitor/core": "^6.0",
    "@capacitor/biometric": "^6.0",
    "@capacitor/filesystem": "^6.0",
    "@vueup/vue-quill": "^1.2"
  },
  "devDependencies": {
    "vite": "^5.0",
    "vite-plugin-pwa": "^0.20",
    "typescript": "^5.3",
    "@vitejs/plugin-vue": "^5.0",
    "naive-ui": "^2.38"
  }
}
```

---

## 九、部署方案

### Web 部署（Vercel）
```
1. GitHub 创建仓库
2. Vercel 导入项目
3. 自动部署
4. 获得访问地址：xxx.vercel.app
5. 分享链接给朋友
```

### PWA 安装（iOS Safari）
```
朋友用 Safari 打开链接
    ↓
点击分享按钮（底部中间）
    ↓
选择"添加到主屏幕"
    ↓
完成！像 App 一样使用
```

### 数据隔离说明
> 每个用户打开应用后，数据独立存储在各自的浏览器 IndexedDB 中。
> 用户 A 无法访问用户 B 的数据，反之亦然。
> 这保证了数据隐私和安全。

---

## 十、风险与解决方案汇总

| 风险等级 | 问题 | 解决方案 |
|---------|------|---------|
| 🔴 高 | 密钥派生不安全 | 使用 PBKDF2（10000+次迭代） |
| 🔴 高 | 错误密码导致解密崩溃 | 校验哈希先验证再解密 |
| 🔴 高 | 内存明文泄露 | shallowRef + 锁定时清除 |
| 🔴 高 | iOS 生物识别无法绑定密钥 | 生物识别仅解锁，密钥存安全区 |
| 🟡 中 | iOS PWA 剪贴板拦截 | execCommand('copy') 同步方案 |
| 🟡 中 | PWA/App 文件系统不同 | 抽象 backup.ts 环境判断 |
| 🟡 中 | IndexedDB 容量限制 | 监控存储用量，提醒清理 |
| 🟢 低 | 加密字段无法索引搜索 | 仅密码/备注加密，其他明文 |
| 🟢 低 | 表单 Schema 迁移 | 代码防御，字段校验 |

---

## 十一、平台兼容性

### 11.1 PWA 支持矩阵

| 平台 | 浏览器 | PWA 支持 | 添加到桌面 | 离线存储 |
|------|--------|---------|-----------|---------|
| **Android** | Chrome / Edge / Samsung Browser | ✅ 完全支持 | ✅ | >1GB |
| **iOS** | Safari | ✅ 完全支持 | ✅ | ~500MB |
| **Windows** | Chrome / Edge | ✅ 完全支持 | ✅ | 无限制 |
| **macOS** | Safari / Chrome / Edge | ✅ 完全支持 | ✅ | 无限制 |

### 11.2 功能差异

| 功能 | Android PWA | iOS PWA | 说明 |
|------|-------------|---------|------|
| 离线可用 | ✅ | ✅ | Service Worker |
| 剪贴板复制 | ✅ | ⚠️ 需处理 | iOS 需 execCommand |
| 生物识别 | ⚠️ 需 App | ⚠️ 需 App | 建议 Capacitor |
| 存储限制 | >1GB | ~500MB | Safari 限制 |
| 后台运行 | ⚠️ 视设备 | ⚠️ 严格限制 | iOS 更严格 |

### 11.3 Android 兼容性说明

#### 浏览器支持
| 浏览器 | 支持程度 | 备注 |
|--------|---------|------|
| Chrome | ⭐⭐⭐ 完全支持 | 推荐使用 |
| Edge | ⭐⭐⭐ 完全支持 | Chromium 内核 |
| Samsung Internet | ⭐⭐⭐ 完全支持 | 三星用户常用 |
| Firefox | ⭐⭐ 支持 | 部分功能可能有差异 |
| UC Browser | ⭐ 一般 | 不推荐 |

#### 添加到主屏幕（Android Chrome）
```
打开 Chrome
    ↓
访问应用网址
    ↓
点击右上角菜单（⋮）
    ↓
选择"添加到主屏幕"或"安装应用"
    ↓
完成！桌面出现应用图标
```

#### Android 注意事项
1. **Chrome/Edge**：完全支持 PWA，可直接添加到主屏幕，推荐使用
2. **生物识别**：PWA 模式需封装为 App（Capacitor）才支持指纹/面部解锁
3. **存储空间**：通常无严格限制，取决于设备剩余空间
4. **后台运行**：部分设备可能限制后台活动，锁定逻辑需测试
5. **屏幕锁定**：部分国产 ROM（如 MIUI、EMUI）可能阻止后台锁定

### 11.4 iOS 兼容性说明

#### 添加到主屏幕（iOS Safari）
```
打开 Safari
    ↓
访问应用网址
    ↓
点击底部分享按钮（方框+箭头）
    ↓
向下滚动，选择"添加到主屏幕"
    ↓
点击右上角"添加"
    ↓
完成！桌面出现应用图标
```

#### iOS 注意事项
1. **必须使用 Safari**：其他浏览器（Chrome/Firefox）不支持 PWA 安装
2. **存储限制**：Safari PWA 约 500MB 限制，需监控存储用量
3. **剪贴板**：必须使用同步方案（execCommand）
4. **生物识别**：需 Capacitor 封装才支持 Face ID/Touch ID

### 11.5 跨平台开发建议

```
┌─────────────────────────────────────────────────────────────┐
│                      开发测试计划                             │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  Phase 1: Web 开发调试                                      │
│    - Chrome DevTools 模拟移动端                              │
│    - 验证所有核心功能                                        │
│                                                              │
│  Phase 2: Android 真机测试                                   │
│    - Chrome DevTools 连接真机                                │
│    - 测试：添加主屏幕、离线、剪贴板、锁定                    │
│                                                              │
│  Phase 3: iOS 真机测试（重点）                               │
│    - Mac Safari 调试或 TestFlight                           │
│    - 测试：添加主屏幕、离线、剪贴板、后台锁定                │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

### 11.6 Capacitor 平台差异

| 功能 | Android | iOS |
|------|---------|-----|
| 生物识别 | Fingerprint / Face Unlock | Face ID / Touch ID |
| 文件系统 | `/storage/emulated/0/` | App Sandbox |
| 状态栏 | 可自定义 | 受系统约束 |
| 推送通知 | FCM | APNs |

---

## 十二、后续可扩展功能

- [ ] 云同步（用户自选云服务）
- [ ] 多语言支持
- [ ] 密码生成器
- [ ] 密码强度检测
- [ ] 浏览器扩展
- [ ] 键盘快捷键
- [ ] 共享密码功能（需后端服务）

---

**文档版本**：v3.0  
**最后更新**：2026-04-12  
**更新内容**：
- 安全架构全面重写（PBKDF2 + 校验哈希）
- 新增内存安全管理
- 新增生物识别绑定逻辑
- 新增平台兼容性处理方案
- 调整开发优先级（安全模块优先）
- 补充风险等级标注
- **新增 Android/iOS 完整兼容性说明**
- **新增跨平台开发测试计划**
- **新增菜单功能模块完整需求**

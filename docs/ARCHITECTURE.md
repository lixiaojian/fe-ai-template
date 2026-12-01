# 架构说明

## 分层

```
main.jsx
  └─ AppProviders (QueryClientProvider)
       └─ BrowserRouter
            └─ App (路由表)
                 ├─ /login      → Login（独立布局）
                 ├─ /app1/*     → features/app1/pages/index.jsx（AppNav + 二级路由）
                 ├─ /app2/*     → features/app2
                 └─ *           → 重定向
```

### 应用壳（`src/app`）

只放与具体业务无关的装配代码：路由表、全局 Provider、404 页。
新增一个应用 = 在 `src/features/` 建目录 + 在 `App.jsx` 加一条 `<Route path="/xxx/*">`。

### 特性模块（`src/features/<name>`）

一个业务应用自包含的目录：

```
features/app1/
├── components/   私有组件（其他 feature 不应引用）
├── hooks/        私有 hooks，通常是对 services 的 Query 封装
├── pages/        路由页面
├── services/     API 函数（纯函数，不含 UI）
└── constants.js  枚举与文案
```

**判定**：只被一个 feature 使用的代码留在 feature 内；被两个及以上 feature 使用才上提到 `components/`、`hooks/`。

### 共享层

| 目录                | 职责                                                   |
| ------------------- | ------------------------------------------------------ |
| `components/ui`     | shadcn 组件，纯展示，不含业务                          |
| `components/common` | 跨业务通用组件（含 hooks/store 依赖，如 ThemeToggle）  |
| `components/layout` | 页面骨架（PageContainer / PageHeader）                 |
| `hooks`             | 跨业务 hooks                                           |
| `lib`               | 第三方封装与基础设施（axios、query-client、env、urls） |
| `stores`            | Zustand stores                                         |
| `utils`             | 纯函数                                                 |
| `styles`            | 全局样式与 token                                       |

## 数据流

```
页面组件
  └─ useXxx()           features/*/hooks
       └─ TanStack Query
            └─ fetchXxx()  features/*/services
                 └─ axios 实例   lib/axios.js
                      └─ 拦截器：CSRF / Bearer / 登录态错误码
```

**规则**

- 页面不直接 import `@/lib/axios`，只通过 hooks 取数。
- `services` 的函数签名即接口契约，替换 mock 为真实接口时页面不用改。
- 写操作的缓存失效放在 mutation 的 `onSuccess` 里，不在页面手动刷新。

## 状态管理边界

| 类型             | 方案                      | 例子                       |
| ---------------- | ------------------------- | -------------------------- |
| 服务端数据       | TanStack Query            | 用户列表、详情             |
| 跨组件客户端状态 | Zustand                   | 全局偏好（当前未建 store） |
| 主题             | `useSyncExternalStore`    | `hooks/use-theme.js`       |
| 组件内状态       | `useState` / `useReducer` | 弹窗开关、输入草稿         |

**禁止**把 Query 已管理的服务端数据再复制进 Zustand。

主题没有用 Context Provider，是因为 `useSyncExternalStore` 直接订阅 localStorage 与
`matchMedia` 更轻，且能从任意组件读写，不需要把整棵树包在 Provider 里。

## 请求层

`src/lib/axios.js` 暴露 `get` / `post` 与 `request` 实例：

- `baseURL` 来自 `VITE_API_BASE_URL`，为空则走同源相对路径。
- **CSRF**：每个请求实时读 `document.cookie`（不在模块加载时缓存），
  因为登录后服务端才下发 cookie、续期时还会轮换。
- **认证**：`readAccessToken()` 是预留的 Bearer 注入点，默认返回 `null`；
  接入真实认证时替换它即可，不在此实现刷新流程。
- **登录态失效**：响应体或 HTTP 401/403 的 `RetCode` 命中 `VITE_AUTH_ERROR_CODES` 时跳转登录页，
  并把原响应体作为 rejection 原因抛出，调用方可继续处理。
- **序列化**：`post` 默认 form-urlencoded；显式传 `Content-Type` 时跳过；
  二进制/FormData 请求体自动去掉默认 Content-Type 以保留 boundary。

## 主题系统

见 `docs/DESIGN.md` 的 Theme 一节。要点：

- `:root` 是亮色，`.dark` 覆盖原始色板；zone 与语义映射只写一次。
- 首屏脚本内联在 `index.html`，必须在样式之前同步执行。
- 业务组件只用 token，切换主题不需要任何组件改动。

## 构建

- 单入口 `src/index.html`，Vite `root` 指向 `src/`，产物输出到 `build/`（`emptyOutDir` 已开启）。
- 分包：`charts`（Recharts 及 d3 依赖）、`vendor`（其余第三方）、入口 chunk，
  示例页通过 `React.lazy` 再拆成独立 chunk。
- Dashboard 是唯一引入 Recharts 的页面，首屏不加载图表库。

## 测试策略

| 层级   | 工具                              | 覆盖                               |
| ------ | --------------------------------- | ---------------------------------- |
| 纯函数 | Vitest                            | 序列化、轮询、store 工厂、规则编译 |
| 组件   | Vitest + Testing Library（jsdom） | DataTable 排序/状态、useTheme      |
| E2E    | Playwright                        | 启动、路由跳转、主题切换与持久化   |

测试就近放在 `__tests__/`，用 `@/` 精确路径引用被测模块，移动文件不必改 import。

## 扩展指引

**新增一个业务应用**

1. 建 `src/features/<name>/{pages,components,hooks,services}`。
2. 在 `src/app/App.jsx` 加 `<Route path="/<name>/*" element={<App />} />`。
3. 应用内导航用带前缀的绝对路径。

**新增一个 API**

1. 在 `features/<name>/services/` 写函数。
2. 在 `features/<name>/hooks/` 用 `useQuery` / `useMutation` 包一层，定义好 queryKey。
3. 页面只用 hook。

**接入真实认证**

1. 实现 `src/lib/axios.js` 的 `readAccessToken()`。
2. 登录成功后保存 token，并让登录页跳回 `service` 参数指定的地址。
3. 需要刷新时在响应拦截器的 401 分支集中处理，不要散落在业务里。

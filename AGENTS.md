# AGENTS.md

## 项目概述

可复用的通用 React SPA 模板。单入口构建（`src/index.html` → `src/main.jsx`），内部通过路由前缀区分多个应用：

- `/src/features/app1`：示例应用。Dashboard / Components / Data Table / Form / 用户管理 / Settings / 空状态与 403 示例页。
- `/src/features/app2`：应用二占位页。
- `/src/features/app1/pages/login.jsx`：独立登录页示例（无导航栏，通过 `/login` 挂载）。

应用数量与名称按需调整：改 `src/app/App.jsx` 的路由、重命名 `src/features/app*/` 目录即可。

## 技术栈

- React 19 + Vite 8（rolldown）
- JavaScript / JSX + JSDoc，不使用 TypeScript
- Tailwind CSS v4（`@tailwindcss/vite` 插件）
- shadcn/ui **Base UI**（`base-nova`），组件位于 `src/components/ui`
- React Router v8
- **TanStack Query v5**：服务端状态、缓存与失效
- Zustand：跨组件客户端状态（当前无业务 store，`storeFactory` 为基础设施）
- Axios：统一请求实例（`src/lib/axios.js`）
- React Hook Form + Zod：表单
- TanStack Table v9：表格能力
- Recharts：图表（仅 Dashboard 使用，已单独分包）
- date-fns：日期处理
- Vitest + Testing Library（jsdom）：单元与组件测试
- Playwright：E2E
- ESLint 10 + Prettier

## 目录结构

```
src/
├── app/                 # 应用壳：App.jsx、路由、Providers、404
│   ├── App.jsx
│   ├── NotFoundPage.jsx
│   └── providers/       # QueryClientProvider 等全局 Provider
├── components/
│   ├── ui/              # shadcn 组件（按语义分类，index.js 统一导出）
│   ├── common/          # 跨业务通用组件（ThemeToggle / ConfirmDialog / SearchForm / 状态组件）
│   └── layout/          # 布局组件（PageContainer / PageHeader）
├── features/
│   └── app1/
│       ├── components/  # 该应用私有组件
│       ├── hooks/       # 该应用私有 hooks（TanStack Query 封装）
│       ├── pages/
│       ├── services/    # 该应用的 API 函数
│       └── constants.js
├── hooks/               # 跨业务 hooks（use-theme）
├── lib/                 # axios / query-client / env / urls / 工具封装
├── stores/              # Zustand stores
├── styles/              # globals.css / themes.css / utilities.css
├── utils/               # 通用纯函数
└── main.jsx
```

**职责边界**：`services` 只放 API 函数，不含 UI；`hooks` 不含 JSX；页面不直接调用 axios。

## 主题

三态主题（浅色 / 深色 / 跟随系统），实现见 `src/hooks/use-theme.js`：

- 偏好写入 `localStorage`（键 `fe-template-theme`），实际主题表现为 `html.dark`；
- `src/index.html` 内联脚本在样式加载前应用主题，避免首屏闪烁，改判定逻辑要与 hook 同步；
- 所有颜色来自 `src/styles/themes.css` 的三层 token：原始色板 `--c-*` → zone token → shadcn 语义 token。
  **业务代码不得硬编码色值**；
- 切换入口在 `src/components/common/theme-toggle`，`Settings` 页也复用同一 hook。

## 状态管理边界

- **TanStack Query**：所有服务端数据。查询条件即 queryKey，不要把它复制进 Zustand。
- **Zustand**：确实需要跨组件共享的客户端状态（如全局偏好）。组件内部状态用 `useState`。
- `src/lib/storeFactory.js` 为「加载一次、全局复用」的非服务端数据提供样板，新代码优先用 Query。

## 表单验证

项目使用 **React Hook Form + Zod**，shadcn/ui base-nova 提供 `Field` 组件族展示字段与错误。
推荐模式、共享组件与约定见 `.agents/skills/form-validation/SKILL.md`。

两种写法并存：

- **命令式**：`useForm` + `Controller` + `Field` 组件族，适合字段少、需要完全控制渲染的场景；
- **声明式**：`@/components/ui` 的 `Form` / `Form.Item` / `Form.List`（API 对齐 Ant Design，底层同样是 RHF），
  适合字段较多、需要栅格布局与统一错误展示的场景。`Form` 可接 `resolver={zodResolver(schema)}`，
  也可用字段级 `rules`，两者可同时生效。示例见 `src/features/app1/pages/form-demo.jsx`。

## 【重要】组件创建规范

- **优先使用 shadcn/ui 已有组件**（https://ui.shadcn.com/docs/components），避免自行实现相同功能的通用 UI 组件。
- 按下面的分流规则决定放到 `components/ui`、`components/common` 还是 feature 内部。
- 仅在组件确实只属于单一应用且不会被共享时，才在该 feature 内部创建局部组件。

### 【重要】`components/ui` 与 `components/common` 的分流

| 目录                    | 放什么                           | 判断标准                                                                                                        | 现有例子                                                          |
| ----------------------- | -------------------------------- | --------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------- |
| `src/components/ui`     | **纯展示组件**（dumb component） | 只吃 props、只吐 JSX：不读 store、不发请求、不依赖路由与登录态；无状态或状态仅限纯 UI 交互（展开、hover、输入） | `button` / `input` / `dialog` / `select` / `data-table` / `stack` |
| `src/components/common` | **业务组件**（smart component）  | 含业务逻辑：读 hooks/store、调接口、依赖路由或主题等                                                            | `theme-toggle` / `confirm-dialog` / `search-form` / `error-state` |

判断方法：组件里出现 `@/hooks`、`@/stores`、`@/lib/axios`、`@/lib/urls` 中任意一个，
或含硬编码的业务文案与接口字段名，就属于 `components/common`。

`components/common` 下按目录组织：一个有内部结构的组件一个目录，入口为 `index.jsx`；
单文件组件（如 `error-state.jsx`）直接平铺。

`components/ui` 内部按语义分类存放，统一由 `src/components/ui/index.js` 导出
（`import { Button } from '@/components/ui'`）。归类规则、引用约定与 JSDoc 规范见
`src/components/ui/AGENTS.md`。

## 环境变量

复制 `.env.example` 为 `.env` 后按需填写（`.env` 已忽略，不入库）：

| 变量                                     | 说明                                             |
| ---------------------------------------- | ------------------------------------------------ |
| `VITE_API_BASE_URL`                      | 网关地址；留空则请求走同源相对路径               |
| `VITE_PASSPORT_URL`                      | 登录页地址；留空则登录态错误码不自动跳转         |
| `VITE_AUTH_ERROR_CODES`                  | 触发跳转登录的错误码，逗号分隔，如 `170,172,174` |
| `VITE_CSRF_COOKIE` / `VITE_UCSRF_COOKIE` | CSRF cookie 名；留空则不注入对应请求头           |

## 路径别名

统一使用 `@/*` → `src/*`（`vite.config.js` 的 `resolve.alias`、`jsconfig.json` 的 `paths`）。
不要新增其他别名；`components/ui` 内部互相引用走精确路径，不 import 入口 `index.js`（会形成循环依赖）。

## 代码规范

ESLint 使用 flat config（`eslint.config.js`），已无 `.eslintrc.cjs` / `.eslintignore`：
忽略项写在配置顶部的 `ignores`，文件类型由各配置块的 `files` 决定，故 `pnpm lint` 不再需要 `--ext`。

未使用变量使用 `_` 前缀可忽略。

### 【重要】React 检查：不引入 eslint-plugin-react

**不要引入 `eslint-plugin-react`**：已停止维护（7.37.5 为最后一版，2025-04），peer 范围不含
ESLint 10，启用即抛 `TypeError: contextOrFilename.getFilename is not a function`。
React 检查由 `eslint-plugin-react-hooks` v7（含 React Compiler 规则）、`eslint-plugin-react-refresh`
（仅约束 `src/app`、`src/features`、`src/components/{common,layout}`）与 ESLint 10 原生承担。

由此留下两条**工具不再覆盖**的约定：

- **仅在运行时用到 `React.xxx` 时才 `import * as React from 'react'`。** 构建走 automatic JSX
  runtime（产物是 `jsx`/`jsxs` 调用，不经 `React.createElement`），纯 JSX 文件里的 React 命名空间
  import 是死代码。JSDoc 中的 `{React.ReactNode}` 是纯文档（`jsconfig.json` 未开启 `checkJs`）
  不受此约束。
- **列表渲染的 `key` 没有 lint 检查**（原 `react/jsx-key` 已随之移除），靠 code review 把关。
  不要为了补这条检查去引入 `eslint-plugin-react`。

### 【重要】禁止同属性工具类重复（IDE 冲突警告）

同一元素上禁止同时书写作用于**同一 CSS 属性**的两个工具类。IDE 会报
`'xxx' applies the same CSS properties as 'yyy'`，运行时 `cn` 会剥离先写的冲突类，
只有最后一个生效，被剥离的那个是死代码。

典型案例：`text-(--text)` 与 `placeholder:text-(--text-3)` 连用。占位符颜色**不要**在业务代码里
用工具类指定——`Input` / `Textarea` 基础类已内置 `placeholder:text-muted-foreground`；
确需自定义时写 CSS 规则，不与 text 颜色类同写。

另一种冗余是 `text-(--x) hover:text-(--x)` 这类与基础值相同的同色变体。

### 【重要】已登记进 @theme 的 token 用短工具类，不写 `(--x)` 简写

`src/styles/globals.css` 的 `@theme inline` 里登记了 `--color-*`，Tailwind 会据此生成短工具类。
此时写 `text-(--brand)` 这类 `var()` 简写，IDE 会报
`The class 'text-(--brand)' can be written as 'text-brand'`，两种写法等价，属于冗余。

**判断方法**：变量名去掉 `--` 后，能在 `@theme inline` 中找到 `--color-<该名字>`，就用短工具类
（`text-(--brand)` → `text-brand`，`bg-(--line)` → `bg-line`）。

注意**别名**：`--bg-card` / `--bg-card-hover` / `--bg-soft` 与 `--card` / `--card-hover` / `--soft`
取值完全相同（见 `themes.css`），后者才是登记名。

**仍用 `(--x)` 写法的两类**（无短类名可用，IDE 也不会警告）：

- 未登记进 `@theme` 的业务 token：`--text` / `--text-2` / `--text-3` / `--overlay`；
- 组件内部或第三方注入的变量：`--card-spacing`、`--anchor-width`、`--available-height`、`--transform-origin`。

### 【重要】直接子元素变体用 `*:` 前缀，不写 `[&>[attr]]`

子选择器是**单个属性选择器**时，`[&>[data-slot=x]]:h-full` 与 `*:data-[slot=x]:h-full` 完全等价，
后者才是 Tailwind v4 的写法。ESLint 已按此拦截（`eslint.config.js` 的 `no-restricted-syntax`），
写完跑 `pnpm lint` 即会提示。

`[&>…]` 仍然合法的三类（没有 `*:` 等价写法，规则也不拦）：

- 元素选择器：`[&>svg]:h-3.5`、`[&>a]:underline`、`[&>tr]:last:border-b-0`；
- 类选择器：`[&>.sr-only]:w-auto`；
- 选择器列表：`[&>[role=checkbox],[role=radio]]:mt-px`（`*:` 只能接单个选择器，逗号会把整条规则拆坏）。

### 【重要】Portal 弹层内可直接使用 token

Dialog / Popover 等弹层内容会 Portal 到 `body`。本模板的 token（`--text`、`--text-2`、`--text-3`、
`--line`、`--brand` 等）**全部挂在 `:root`**（见 `src/styles/themes.css`），不在任何 zone 类下，
因此弹层内**同样可解析**，短工具类与 `(--x)` 写法都可直接用，无需改写为字面值。

## 测试

- 单元 / 组件测试：`pnpm test:run`（监听模式 `pnpm test`）。测试就近放在同目录 `__tests__/`。
- 组件渲染与交互用 Testing Library；纯函数直接断言。
- E2E：`pnpm test:e2e`，首次需 `pnpm exec playwright install chromium`。
- 提交前最低验证：`pnpm lint && pnpm test:run && pnpm build`。

## 【重要】Playwright 验证产物用后即清

用 Playwright 或 `playwright-cli` 做页面验证时，产物一律落在 `.playwright-cli/`（已在 `.gitignore` 中），
**任务结束前删除本次生成的文件**：

```bash
rm -f .playwright-cli/*.png .playwright-cli/*.yml .playwright-cli/*.log
```

- **`--filename` 相对当前工作目录解析**，写 `--filename=verify.png` 会把截图丢到**仓库根目录**，
  成为未跟踪文件污染 `git status`。正确写法：不传 `--filename`，或传
  `--filename=.playwright-cli/verify.png`。
- 任务收尾时一并 `git status` 复查。

## 【重要】注意事项

- 不要直接修改 `build/`，它是构建产物。
- `docs/` 目录已在 `src/styles/globals.css` 中用 `@source not "../../../docs"` 排除，
  避免文档正文里的工具类被 Tailwind 提取成死规则；调整目录结构时同步确认该路径。
- `pnpm install` 可能提示某些依赖的 build scripts 被忽略（pnpm 默认阻止依赖执行安装脚本），
  一般不影响构建。Vite 8 已改用 rolldown，**esbuild 不再是依赖**；若确实有包需要执行安装脚本，
  用 `pnpm approve-builds`。
- **Tailwind 走 `@tailwindcss/vite` 插件，不要重新引入 PostCSS 管线。** 仓库已无
  `postcss.config.js`，也没有 `autoprefixer` / `postcss` 依赖——Tailwind v4 内置了导入处理
  与厂商前缀，这两者属冗余。若某工具提示需要 PostCSS 配置，先确认它是否真的不支持 Vite 插件形态。
- **Prettier 已接入 `prettier-plugin-tailwindcss`**（见 `.prettierrc`），会重排类名顺序。
  跑 `pnpm format` 后的类名顺序变化属于预期，不要手工还原。

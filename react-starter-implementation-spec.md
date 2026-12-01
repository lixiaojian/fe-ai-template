# React 通用前端模板实施规范

> 本文档描述模板**当前应达到的状态**，是实施与验收的唯一依据。
> 交给 AI 实施前，先阅读完整规范再检查工作目录；目录已有内容时先识别并保留有效配置，不要直接覆盖。
>
> **项目目标：** 一个可复用、适合 AI 辅助开发的通用 React SPA 模板，
> 兼容 Claude Code 与 OpenCode。

---

## 1. 项目目标与约束

### 1.1 项目定位

构建一个通用 React 前端 Starter，而不是特定业务后台模板。模板应提供：

- 可直接启动、开发、构建的基础工程。
- 清晰、可扩展的项目目录结构。
- 统一的 UI 设计系统和主题能力。
- 可复用的基础组件与示例页面。
- API、路由、状态管理、表单和测试基础设施。
- Claude Code 与 OpenCode 可共同使用的 Agent 规则和 Skills。

### 1.2 必须遵守的技术约束

- React + Vite，采用 SPA 架构。
- 使用 **JavaScript / JSX**，不使用 TypeScript。
- 使用 **Tailwind CSS v4**。
- 使用 **shadcn/ui**，基础组件体系为 **Base UI**（`@base-ui/react`，shadcn `base-nova` 风格）。
  不使用 Radix UI。
- 使用 ES Modules。
- 不引入 Next.js、Remix 等全栈框架。
- 不引入其他 CSS 框架替代 Tailwind CSS。
- 不要未经确认更换本规范指定的核心技术栈。
- 使用依赖的稳定版本，并确保依赖版本彼此兼容。
- shadcn/ui 生成组件必须使用 `.jsx`，配置 `components.json` 中
  `tsx: false`。
- **不要引入 `eslint-plugin-react`**：该项目已停止维护，peer 范围不含 ESLint 10，
  启用即抛 `TypeError: contextOrFilename.getFilename is not a function`。
  React 相关检查由 `eslint-plugin-react-hooks` 与 `eslint-plugin-react-refresh` 承担。

如果当前目录已有代码、配置或用户自定义内容，先检查再修改；不得为了符合模板而无差别删除现有文件。

---

## 2. 技术栈

| 分类           | 技术                            | 用途                                       |
| -------------- | ------------------------------- | ------------------------------------------ |
| UI 框架        | React 19                        | 页面与组件                                 |
| 构建工具       | Vite 8（rolldown）              | 开发服务器与生产构建                       |
| 语言           | JavaScript / JSX                | 应用开发，不使用 TypeScript                |
| CSS            | Tailwind CSS v4                 | 样式系统，走 `@tailwindcss/vite` 插件      |
| UI 组件        | shadcn/ui + Base UI             | 可定制基础组件（base-nova 风格）           |
| 图标           | lucide-react                    | 图标                                       |
| 路由           | React Router v8                 | SPA 路由                                   |
| 服务端状态     | TanStack Query v5               | 请求缓存与异步状态                         |
| 客户端全局状态 | Zustand v5                      | 跨组件客户端状态                           |
| HTTP           | Axios                           | 统一请求封装                               |
| 表单           | React Hook Form                 | 表单状态管理                               |
| 数据校验       | Zod v4                          | 运行时数据校验                             |
| 表格           | TanStack Table v9               | 数据表格能力                               |
| 图表           | Recharts                        | 数据可视化                                 |
| 日期           | date-fns                        | 日期处理                                   |
| 字体           | Inter Variable / JetBrains Mono | 拉丁与数字，等宽数字与代码                 |
| 单元/组件测试  | Vitest + Testing Library        | 测试                                       |
| E2E 测试       | Playwright                      | 浏览器端测试                               |
| 代码规范       | ESLint + Prettier               | 质量与格式，含 Tailwind 类名排序与禁用写法 |

### 2.1 状态管理边界

- TanStack Query 管理服务端数据、缓存、请求状态和失效刷新。
- Zustand 仅管理确实需要跨组件共享的客户端状态，例如侧边栏状态或界面偏好。
- 组件内部状态优先使用 React `useState` / `useReducer`。
- 主题状态用 `useSyncExternalStore` 订阅 localStorage 与 `matchMedia`，不额外包 Provider。
- 不得把 TanStack Query 已管理的服务端数据重复复制到 Zustand。

### 2.2 依赖安装原则

- 先安装项目基础必需依赖。
- 图表、复杂表格等能力可以保留依赖，但示例应保持轻量。
- 不要为了使用某个 Skill 而引入运行时依赖。
- 不要重复安装已有依赖。
- 安装前检查 Node.js、npm/pnpm 版本及项目现状。
- 在 README 中记录实际使用的包管理器和 Node.js 版本要求。

---

## 3. 项目目录结构

按以下结构组织项目。可根据实际实现做小幅调整，但必须保持职责边界清晰。

```text
react-starter/
├── .agents/
│   └── skills/                    # Skills 实体（Claude Code / OpenCode 共用）
├── .claude/
│   └── skills/                    # 指向 .agents/skills 的软链（随仓库入库）
├── public/
│   ├── images/
│   └── favicon.svg
├── src/
│   ├── index.html                 # 唯一入口 HTML（含首屏主题脚本）
│   ├── main.jsx                   # 入口脚本：字体、全局样式、Providers、Router
│   ├── app/
│   │   ├── App.jsx                # 顶层路由
│   │   ├── NotFoundPage.jsx       # 404
│   │   └── providers/
│   │       └── index.jsx          # AppProviders（TanStack Query）
│   ├── components/
│   │   ├── ui/                    # shadcn 组件（按语义分类，index.js 统一导出）
│   │   │   ├── general/           # button / badge / separator
│   │   │   ├── layout/            # card / carousel / col / row / stack
│   │   │   ├── navigation/        # breadcrumb / dropdown-menu / tabs
│   │   │   ├── data-entry/        # input / textarea / label / select / checkbox / radio-group / switch / field / form
│   │   │   ├── data-display/      # table / data-table / empty / progress / skeleton
│   │   │   └── feedback/          # dialog / drawer / tooltip / sonner / error-alert
│   │   ├── common/                # 跨业务组件（theme-toggle / confirm-dialog / search-form / loading-state / error-state / result-page）
│   │   └── layout/                # page-container / page-header
│   ├── features/
│   │   ├── app1/                  # 示例应用
│   │   │   ├── components/        # 应用私有组件
│   │   │   ├── hooks/             # 应用私有 hooks（Query 封装）
│   │   │   ├── pages/             # 页面
│   │   │   ├── services/          # 应用 API 函数
│   │   │   └── constants.js
│   │   └── app2/                  # 应用二占位
│   ├── hooks/
│   │   └── use-theme.js           # 三态主题
│   ├── lib/
│   │   ├── axios.js               # 请求实例与拦截器
│   │   ├── query-client.js        # QueryClient 配置
│   │   ├── env.js
│   │   ├── urls.js
│   │   ├── form-urlencoded.js
│   │   ├── poll.js
│   │   └── storeFactory.js
│   ├── services/                  # 全局 API 服务（当前为空占位）
│   ├── stores/                    # Zustand stores（当前为空占位）
│   ├── styles/
│   │   ├── globals.css            # Tailwind 入口、@theme、base 层
│   │   ├── themes.css             # 明暗色板与语义 token
│   │   └── utilities.css          # vendor 的 shadcn 工具类
│   └── utils/
│       └── helpers.js             # 通用纯函数
├── scripts/
│   └── vitest-setup.js            # Testing Library 断言与 jsdom 补丁
├── tests/
│   └── e2e/                       # Playwright 用例
├── docs/
│   ├── DESIGN.md
│   ├── ARCHITECTURE.md
│   └── COMPONENTS.md
├── AGENTS.md
├── README.md
├── components.json
├── jsconfig.json
├── vite.config.js                 # Vite + Vitest 配置
├── playwright.config.js
├── eslint.config.js
├── .prettierrc
└── package.json
```

> 单元/组件测试就近放在被测文件同级的 `__tests__/`，不集中到 `tests/unit`；
> `tests/` 只放 E2E。Vitest 缓存通过 `cacheDir` 指回仓库根，避免在 `src/` 下生成 `node_modules`。

### 3.1 目录职责

| 目录                | 职责                                     | 约束                                           |
| ------------------- | ---------------------------------------- | ---------------------------------------------- |
| `components/ui`     | shadcn（Base UI）基础组件，按语义分类    | 保持可组合，不放业务逻辑                       |
| `components/common` | 跨业务通用组件                           | 可以依赖 hooks / store，但不得依赖具体 feature |
| `components/layout` | 页面骨架（PageContainer / PageHeader）   | 不处理业务 API                                 |
| `features/<name>`   | 业务功能模块                             | 自包含 components / hooks / pages / services   |
| `services`          | 跨应用 API 服务                          | 应用内 API 放 `features/<name>/services`       |
| `stores`            | 全局客户端状态                           | 不存储服务端缓存副本                           |
| `hooks`             | 跨业务通用 Hooks                         | 业务专属 Hook 放对应 feature                   |
| `lib`               | Axios、QueryClient、env、urls 等基础设施 | 不作为随意堆放代码的目录                       |
| `utils`             | 通用纯函数                               | 避免与 `lib` 职责重复                          |
| `styles`            | 全局样式与设计 token                     | 颜色只来自 `themes.css`                        |

业务模块只有在复杂度真实增加时才拆分目录，不要为了形式而过度分层。

---

## 4. 工程初始化与配置

### 4.1 创建项目

如果当前目录不是已有项目，使用 Vite 的 React JavaScript 模板初始化：

```bash
pnpm create vite . --template react
pnpm install
```

如果目录已有项目，先审查
`package.json`、配置文件和源码，不要重新初始化覆盖。

### 4.2 Tailwind CSS v4

安装：

```bash
pnpm add tailwindcss @tailwindcss/vite
```

在 `vite.config.js` 中配置 React、Tailwind Vite 插件、入口与 `@` 别名。
当前实现的关键项：

```javascript
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import path from 'node:path';

export default defineConfig({
    appType: 'spa',
    plugins: [react(), tailwindcss()],
    // 入口在 src/，产物输出到仓库根 build/
    root: path.resolve(import.meta.dirname, 'src'),
    cacheDir: path.resolve(import.meta.dirname, 'node_modules/.vite'),
    envDir: import.meta.dirname,
    publicDir: path.resolve(import.meta.dirname, 'public'),
    build: {
        outDir: path.resolve(import.meta.dirname, 'build'),
        emptyOutDir: true,
        rolldownOptions: {
            input: { index: path.resolve(import.meta.dirname, 'src/index.html') },
            output: {
                codeSplitting: {
                    groups: [
                        { name: 'charts', test: /node_modules[\\/](recharts|d3-)/, priority: 20 },
                        { name: 'vendor', test: /node_modules/, priority: 10 },
                    ],
                },
            },
        },
    },
    resolve: {
        alias: { '@': path.resolve(import.meta.dirname, 'src') },
    },
    // Vitest 复用同一份配置，不另建 vitest.config.js
    test: {
        environment: 'jsdom',
        globals: true,
        setupFiles: ['../scripts/vitest-setup.js'],
        include: ['**/*.test.{js,jsx}'],
        css: false,
    },
});
```

注意 `root` 指向 `src/` 后，`cacheDir` / `envDir` / `publicDir` 都要显式指回仓库根，
否则缓存、`.env` 与静态资源会落在 `src/` 下。

全局 CSS 使用 Tailwind v4 入口：

```css
@import 'tailwindcss';
```

不要照搬 Tailwind v3 的 `tailwind.config.js`、`@tailwind base`
等旧配置，除非某个实际依赖明确要求。

### 4.3 JavaScript 路径别名

创建 `jsconfig.json`：

```json
{
    "compilerOptions": {
        "baseUrl": ".",
        "paths": {
            "@/*": ["./src/*"]
        }
    },
    "exclude": ["node_modules", "dist"]
}
```

### 4.4 shadcn/ui

运行：

```bash
npx shadcn@latest init
```

选择 **Base UI** 作为基础组件体系（`style: "base-nova"`）。确认 `components.json`
至少满足：

```json
{
    "tsx": false,
    "rsc": false
}
```

保留 CLI 生成的其他有效字段，不要用上述片段覆盖完整配置。

生成组件必须为 `.jsx`，并遵循项目的 `@` 路径别名。

当前已生成的组件：

```text
button badge separator card carousel col row stack breadcrumb dropdown-menu tabs
input textarea label select checkbox radio-group switch field form
table data-table empty progress skeleton dialog drawer tooltip sonner error-alert
```

`components.json` 的 `aliases` 指向 `@/components/ui/general`，CLI 新增组件会先落到
`general/`，随后按语义移动到对应分类并补 `index.js` 导出。`popover` / `calendar`
按需再装，不预置。

如果 shadcn CLI 的组件名称或安装参数发生变化，以 CLI 帮助和官方文档为准。

### 4.5 依赖清单

使用 pnpm 安装。当前直接依赖与用途：

```bash
# 运行时
pnpm add react react-dom react-router
pnpm add @base-ui/react @tanstack/react-query @tanstack/react-table zustand
pnpm add axios react-hook-form @hookform/resolvers zod
pnpm add recharts date-fns lucide-react sonner
pnpm add cn class-variance-authority embla-carousel-react tw-animate-css
pnpm add @fontsource-variable/inter @fontsource-variable/jetbrains-mono

# 开发
pnpm add -D vite @vitejs/plugin-react tailwindcss @tailwindcss/vite
pnpm add -D eslint @eslint/js globals eslint-config-prettier
pnpm add -D eslint-plugin-prettier eslint-plugin-react-hooks eslint-plugin-react-refresh
pnpm add -D prettier prettier-plugin-tailwindcss
pnpm add -D vitest jsdom @testing-library/react @testing-library/jest-dom
pnpm add -D @testing-library/user-event @playwright/test
pnpm add -D shadcn
```

**不要安装 `eslint-plugin-react`**（与 ESLint 10 不兼容）。根据所选 shadcn
组件补充其 peer dependencies，不要重复安装。

### 4.6 package.json scripts

`package.json` 的脚本：

```json
{
    "scripts": {
        "dev": "vite",
        "devPrd": "vite --mode production",
        "buildPre": "vite build --mode preproduction",
        "build": "vite build --mode production",
        "preview": "vite preview",
        "lint": "eslint . --cache",
        "lint:fix": "eslint . --cache --fix",
        "test": "vitest",
        "test:run": "vitest run",
        "test:e2e": "playwright test",
        "format": "prettier --write .",
        "format:check": "prettier --check ."
    }
}
```

ESLint、Prettier、Vitest、Playwright 配置与脚本必须真实匹配，不要只加脚本不配配置。

---

## 5. UI 设计系统

UI 设计系统是模板的核心资产。所有页面和组件应遵循 `docs/DESIGN.md`。

### 5.1 设计原则

- 视觉简洁、层次清晰、信息易读。
- 设计服务于内容和用户任务，不为装饰牺牲可用性。
- 不使用千篇一律的 AI 默认页面风格。
- 统一颜色、字体、间距、圆角、阴影和动效。
- 兼顾桌面端和移动端。
- 支持 Light / Dark / System 三种主题模式。
- 优先使用设计 Token，不随意散落任意 CSS 数值。
- 确保键盘可操作、焦点状态清晰、颜色对比度合理。

### 5.2 DESIGN.md 内容

创建 `docs/DESIGN.md`，至少定义：

| 领域          | 内容                                                   |
| ------------- | ------------------------------------------------------ |
| Color         | 三层 token 色板（原始 / zone / shadcn 语义），含对比度 |
| Typography    | 字体族、字号、字重、行高                               |
| Spacing       | 基础间距尺度                                           |
| Radius        | 各档圆角及其使用场景                                   |
| Shadow        | 卡片与弹层的阴影层级                                   |
| Layout        | Container、Grid、Breakpoint                            |
| Components    | Button、Input、Card、Dialog、Table 等视觉规则          |
| Interaction   | Hover、Focus、Active、Disabled、Loading                |
| Motion        | 动画时长、缓动曲线、减少动态效果                       |
| Theme         | Light / Dark 主题映射与切换机制                        |
| Accessibility | 键盘操作、ARIA、对比度、焦点可见性                     |

颜色使用 **hex**，按三层结构管理：原始色板 `--c-*` → zone token（`--text`、`--line`、
`--brand` 等）→ shadcn 语义 token（`--background`、`--primary` 等）。只改原始色板即可
切换整套配色；变量命名与实际 shadcn 版本保持一致。字体为自托管 Inter Variable（拉丁/数字）
与 JetBrains Mono（数字、时间戳、代码），中文回落系统字体。

### 5.3 主题能力

当前实现：

- 三态：`light` / `dark` / `system`，入口在 `src/hooks/use-theme.js`，用
  `useSyncExternalStore` 订阅 localStorage 与 `matchMedia`。
- 偏好键为 `fe-template-theme`；实际主题表现为 `<html class="dark">`。
- 首屏由 `src/index.html` 的内联脚本在样式之前应用，避免闪白；该脚本与 hook
  共用同一判定逻辑，改动需同步两处。
- `:root` 为浅色、`.dark` 覆盖原始色板；zone 与语义映射只写一次。
- `theme-color` meta 随实际主题更新。
- 业务组件只使用 token，不写死颜色。

### 5.4 示例页面

模板包含以下页面，均在 `src/features/app1/pages/` 下按路由懒加载：

1.  **Dashboard** `/app1/dashboard`：统计卡片、双序列趋势图、渠道分布、活动列表。
2.  **Components** `/app1/components`：Button / Badge / 表单控件 / 反馈状态 / 进度。
3.  **Data Table** `/app1/data-table`：搜索、排序、分页、行选择、操作菜单。
4.  **Form** `/app1/form`：zodResolver 与字段 rules、依赖校验、Form.List、错误定位。
5.  **Settings** `/app1/settings`：三态主题预览卡、通知开关。
6.  **Login** `/login`：独立布局的登录表单示例，不接真实认证。
7.  **404** `/404`：未找到页面。
8.  **403** `/app1/403`：无权限页面。
9.  **Empty State** `/app1/empty`：无数据、搜索无结果、引导创建。
10. **用户列表** `/app1/users`：TanStack Query + DataTable + 弹窗 / 抽屉组合。

这些页面既是模板演示，也是后续 AI
实现新功能时可参考的代码样例。不要将示例页面伪装成真实业务功能。

---

## 6. 通用组件建设

当前沉淀的通用组件：

- `components/layout`：`PageContainer`、`PageHeader`
- `components/ui`：`DataTable`（TanStack Table 封装）、`Empty` 组件族
- `components/common`：`ConfirmDialog`、`SearchForm`、`LoadingState`、`ErrorState`、
  `ResultPage`、`ThemeToggle`

组件要求：

- 先检查 shadcn/ui 是否已有合适组件。
- 不要为了统一 API 而给所有 Button、Input 等基础组件再包一层。
- 不要复制 shadcn 组件后形成两套难以维护的实现。
- 通过组合而不是大量布尔属性扩展组件。
- 组件 API 保持简单、语义清晰。
- 通用组件不能依赖某个具体业务 feature。
- 复杂组件应提供清晰的使用示例。

创建 `docs/COMPONENTS.md`，记录组件用途、Props、使用示例和不适用场景。

---

## 7. API 与状态基础设施

### 7.1 Axios

`src/lib/axios.js` 是唯一请求实例，当前能力：

- `baseURL` 来自 `VITE_API_BASE_URL`，为空走同源相对路径；超时 90s，`withCredentials: true`。
- 默认 `application/x-www-form-urlencoded`；显式传入 `Content-Type` 时跳过序列化；
  `FormData` / `Blob` 等原始请求体自动移除默认头，避免 multipart 丢失 boundary。
- CSRF：每个请求**实时**读取 `VITE_CSRF_COOKIE` / `VITE_UCSRF_COOKIE` 对应的 cookie，
  不在模块加载时缓存。
- 登录态：响应体 `RetCode` 或 HTTP 401/403 命中 `VITE_AUTH_ERROR_CODES` 时，
  按需跳转 `VITE_PASSPORT_URL`，并把原响应体作为 rejection 抛出。
- 认证扩展点：`readAccessToken()` 默认返回 `null`，接入认证时替换该函数即可；
  模板不实现 token 刷新流程。
- 页面不直接创建 Axios 实例；API 函数放在 `features/<name>/services`。

`.env.example` 只放变量名与示例占位值，不得提交真实密钥。

### 7.2 TanStack Query

- `src/lib/query-client.js` 导出全局 `QueryClient`：`staleTime: 30s`、
  失败重试 1 次（4xx 不重试）、关闭窗口聚焦自动刷新。
- `src/app/providers/index.jsx` 挂载 `QueryClientProvider`。
- 查询条件即 queryKey；示例见 `features/app1/hooks/use-users.js`。
- mutation 成功后在 `onSuccess` 里 `invalidateQueries`，页面不手动刷新。
- 页面展示 Loading、Error、Empty 状态。

### 7.3 Zustand

- 只存放跨组件共享的客户端状态；当前业务尚未建立 store，`stores/` 为空占位。
- `src/lib/storeFactory.js` 为「加载一次、全局复用」的异步数据提供样板切片
  （请求代次 + in-flight 去重）。
- Store 按领域拆分，避免无限膨胀；持久化时明确范围，不保存敏感数据。
- 主题不使用 Zustand，见 5.3。

---

## 8. Agent Skills 清单与安装

目标是让 Claude Code 和 OpenCode 尽可能共用一份 Skill
文件，减少重复维护。

### 8.1 Skills 清单

| Skill                         | 职责                        | 优先级 |
| ----------------------------- | --------------------------- | ------ |
| `frontend-design`             | 页面视觉设计与实现指导      | P0     |
| `ui-ux-pro-max`               | 设计系统、风格与 UX 方案    | P0     |
| `shadcn`                      | shadcn 组件查询、安装与组合 | P0     |
| `web-design-guidelines`       | UI、可访问性和响应式审查    | P1     |
| `vercel-react-best-practices` | React 性能与开发最佳实践    | P1     |
| `vercel-composition-patterns` | React 组件组合模式          | P1     |
| `emil-design-eng`             | 动效与微交互                | P2     |
| `form-validation`             | 本项目表单验证规范（自建）  | P0     |

Skills 是按任务触发的专项知识，不是每次任务都必须全部加载。

### 8.2 通用目录

优先采用项目级：

```text
.agents/skills/
```

Skill 实体统一放 `.agents/skills/`，随仓库提交。OpenCode 原生扫描该目录；
Claude Code 只认 `.claude/skills/`，因此在 `.claude/skills/` 下为每个 Skill 建
指向 `../../.agents/skills/<name>` 的相对软链，并把软链一并提交。
`skills-lock.json` 记录来源与哈希。不要复制多份实体。

### 8.3 安装命令参考

先查看 CLI 参数：

```bash
npx skills add --help
```

安装命令（`skills` CLI 会自动生成 `.claude/skills` 软链）：

```bash
npx skills add anthropics/skills --skill frontend-design -a claude-code -a opencode -y
npx skills add shadcn/ui --skill shadcn -a claude-code -a opencode -y
npx skills add vercel-labs/agent-skills --skill web-design-guidelines -a claude-code -a opencode -y
npx skills add vercel-labs/agent-skills --skill vercel-react-best-practices -a claude-code -a opencode -y
npx skills add vercel-labs/agent-skills --skill vercel-composition-patterns -a claude-code -a opencode -y
npx skills add nextlevelbuilder/ui-ux-pro-max-skill --skill ui-ux-pro-max -a claude-code -a opencode -y
npx skills add emilkowalski/skills --skill emil-design-eng -a claude-code -a opencode -y
```

另有项目自建 Skill `form-validation`，实体直接在 `.agents/skills/form-validation/`。

`.claude/skills/` 只需软链，不复制实体。

### 8.4 安装验证

- 检查每个 Skill 目录中是否存在 `SKILL.md`，frontmatter 的 `name` / `description` 有效。
- 确认 `.claude/skills/<name>` 是指向 `.agents/skills/<name>` 的相对软链。
- 确认 Skill 内的脚本与资源路径完整。
- 在 Claude Code 中查看 Skill 列表、OpenCode 中查看项目 Skills，确认可被发现。
- 在 README 记录安装与验证方式；未验证的兼容性不要写成已支持。

---

## 9. AI 开发规范：AGENTS.md

`AGENTS.md` 位于项目根目录，作为 Claude Code 和 OpenCode 共享的项目规则，
使用中文编写，是仓库内**唯一权威**的 AI 规则文件，内容比本节
的要点更细。核心约定：

- **技术栈**：React + Vite + JavaScript/JSX + Tailwind v4 + shadcn（Base UI）+ React Router +
  TanStack Query + Zustand + Axios + RHF/Zod + TanStack Table + Recharts + Vitest + Playwright。
  不引入 TypeScript、Next.js 或其他 UI 框架。
- **目录与归属**：`components/ui` 放纯展示 shadcn 组件；`components/common` 放含业务/hooks 依赖的
  跨业务组件；`components/layout` 放页面骨架；业务代码留在 `features/<name>`。
- **状态**：服务端数据只用 TanStack Query；客户端共享状态用 Zustand；组件内用 `useState`；
  不复制服务端数据。
- **API**：只用 `src/lib/axios.js`；页面不直接调用 Axios；API 函数按 feature 放在 services。
- **样式**：只用 token，不硬编码色值；Tailwind v4 简写与 `*:` 子元素变体按 `eslint.config.js`
  的规则书写；不引入其他 CSS 框架。
- **设计**：新增页面前先读 `docs/DESIGN.md`，复用已有组件，覆盖 Loading / Empty / Error / Disabled，
  并检查响应式与可访问性。
- **质量**：提交前跑 `pnpm lint`、`pnpm test:run`、`pnpm build`；不要把未执行的命令写成通过。

具体条目以仓库根目录的 `AGENTS.md` 为准，本节不重复维护。

### 9.1 规则分层

- `AGENTS.md`：Claude Code 与 OpenCode 共用的项目规则（中文，唯一权威）。
- `.agents/skills/`：Skills 实体；`.claude/skills/` 为指向它的软链。
- `docs/`：`DESIGN.md`、`ARCHITECTURE.md`、`COMPONENTS.md`。
- 不设项目级 `CLAUDE.md`、`.claude/rules/` 或 `.opencode/`：当前没有需要单独维护的工具专属规则，
  多一份就是多一处漂移。

不要在多个文件重复维护同一条规则。共享规则以 `AGENTS.md` 为主。

---

## 10. 页面开发工作流

新增页面或功能时，AI 应按以下流程工作：

1.  **需求分析**：明确页面目标、用户任务、信息层级和交互。
2.  **读取规范**：阅读 `AGENTS.md`、`docs/DESIGN.md` 和相关组件文档。
3.  **检查现有实现**：查找已有页面、组件、Hooks 和 API，避免重复建设。
4.  **设计规划**：复杂页面先给出布局、视觉层次和组件结构方案。
5.  **组件规划**：优先复用 shadcn/ui 和项目通用组件。
6.  **代码实现**：遵守目录、状态、API 和样式规范。
7.  **状态补齐**：处理 Loading、Empty、Error、Disabled 等状态。
8.  **质量审查**：检查响应式、可访问性、交互反馈和视觉一致性。
9.  **验证**：执行 `pnpm lint`、`pnpm test:run`、`pnpm build`；必要时用
    `pnpm test:e2e` 或 Playwright 检查浏览器效果。
10. **交付总结**：列出修改文件、实现内容、验证结果和未完成事项。

### 10.1 页面开发提示词模板

```markdown
# UI 页面开发任务

请根据需求开发一个新的 React 页面。

## 开发前

1. 阅读 AGENTS.md。
2. 阅读 docs/DESIGN.md。
3. 检查现有组件和页面。
4. 根据任务需要调用合适的 UI Design Skills。
5. 先明确页面布局、视觉层次和组件结构。

## 技术约束

- React + JavaScript
- Tailwind CSS v4
- shadcn/ui（Base UI）
- Lucide React
- 不使用 TypeScript
- 不使用 Next.js

## 设计要求

- 避免模板化的 AI 页面风格。
- 保持视觉层次清晰。
- 统一颜色、字体、间距和圆角。
- 优先使用现有设计 Token。
- 充分利用 shadcn/ui 组件。
- 兼顾桌面端和移动端。
- 补充 Loading、Empty、Error 状态。

## 实现要求

- 优先复用已有组件。
- 避免重复实现相同功能。
- 页面和业务逻辑适当分离。
- 保持组件职责清晰。
- 避免不必要的依赖。

## 完成后

1. 运行 `pnpm format:check` 与 `pnpm lint`。
2. 运行 `pnpm test:run`。
3. 运行 `pnpm build`。
4. 检查页面响应式（含 390px）和交互状态。
5. 使用浏览器验证关键流程（如环境允许）。
6. 总结实现内容和遗留问题。
```

---

## 11. 测试与质量要求

### 11.1 Vitest

- 配置在 `vite.config.js` 的 `test` 段（不另建 `vitest.config.js`）：`environment: 'jsdom'`、
  `globals: true`、`setupFiles: ['../scripts/vitest-setup.js']`。
- `scripts/vitest-setup.js` 注入 `@testing-library/jest-dom/vitest`、补齐 jsdom 缺失的
  `matchMedia`，并在每个用例后 `cleanup()`。
- 测试就近放在被测模块同级的 `__tests__/`，用 `@/` 精确路径引用。
- 当前覆盖：纯函数（请求序列化、轮询、store 工厂、表单规则）、组件（DataTable、use-theme）。
- `pnpm test` 为监听模式，`pnpm test:run` 为单次执行。

### 11.2 Playwright

- 配置在 `playwright.config.js`：`testDir: './tests/e2e'`，`baseURL: http://localhost:5173`，
  自动启动 `pnpm dev`，Chromium 项目。
- 当前用例：首页打开、导航跳转、主题切换与持久化、未知路由重定向。
- 首次运行需 `pnpm exec playwright install chromium`。
- 不要将未执行的 E2E 测试标记为通过；产物 `test-results/`、`playwright-report/` 不入库。

### 11.3 完成验收命令

```bash
pnpm format:check
pnpm lint
pnpm test:run
pnpm build
```

Playwright 浏览器环境就绪后再执行：

```bash
pnpm test:e2e
```

---

## 12. README 要求

README 至少包含：

1.  项目介绍和技术栈。
2.  Node.js 版本要求（`^22.22.0 || >=24`，见 `package.json` 的 `engines`）。
3.  安装依赖和启动命令（pnpm）。
4.  环境变量配置说明。
5.  项目目录结构。
6.  shadcn/ui 组件添加方式。
7.  主题切换方式（三态、持久化、token 位置）。
8.  测试、Lint、Format 和 Build 命令。
9.  Claude Code / OpenCode Skills 安装与验证方式。
10. 文档入口：`docs/DESIGN.md`、`docs/ARCHITECTURE.md`、`docs/COMPONENTS.md`、`AGENTS.md`。

提供 `.env.example`，只放变量名和示例占位值，不放真实密钥。

---

## 13. 构建顺序

按阶段实施，每个阶段完成后跑一次对应验证。

### 阶段 1：基础工程

- 初始化 Vite + React JavaScript 工程（单入口 `src/index.html`）。
- 配置 Tailwind CSS v4（`@tailwindcss/vite`，不引入 PostCSS）。
- 配置 `@/*` 别名与 `jsconfig.json`。
- 初始化 shadcn（`base-nova` / Base UI），确保生成 `.jsx`。
- 安装运行时与开发依赖（见 4.5），配置 ESLint、Prettier、Vitest、Playwright 脚本。
- 配置 `vite.config.js` 的 `root` / `cacheDir` / `envDir` / `publicDir` / 别名 / 分包 / Vitest。

### 阶段 2：设计系统与通用组件

- 建立 `styles/themes.css` 的三层 token，`:root` 浅色、`.dark` 深色。
- 接入 Inter / JetBrains Mono 自托管字体。
- 实现 `hooks/use-theme.js` 与 `index.html` 首屏脚本。
- 调整基础组件（Input / Select / Textarea / Button / Checkbox / Radio / Switch / Card / Table）。
- 建立 `PageContainer`、`PageHeader`、`DataTable`、`ConfirmDialog`、`SearchForm`、
  `LoadingState`、`ErrorState`、`ResultPage`、`ThemeToggle`。
- 编写 `docs/DESIGN.md` 与 `docs/COMPONENTS.md`。

### 阶段 3：示例页面

- Dashboard、Components、Data Table、Form、Settings、Login、403、404、Empty State、用户列表。
- 页面按路由懒加载；图表库单独分包。

### 阶段 4：AI 工程化

- 编写 `AGENTS.md`（中文，权威规则）。
- 安装 Skills 到 `.agents/skills/`，在 `.claude/skills/` 建软链，提交 `skills-lock.json`。
- 编写 `docs/ARCHITECTURE.md`，完善 README。
- 在 Claude Code 与 OpenCode 中验证 Skills 可被发现。

### 阶段 5：验收

```bash
pnpm format:check
pnpm lint
pnpm test:run
pnpm build
pnpm test:e2e   # 需先 pnpm exec playwright install chromium
```

- 开发服务器可以启动，主要页面可访问。
- 浅色 / 深色 / 跟随系统均正常，刷新后主题保持。
- shadcn 组件、表单、表格、图表正常工作。
- 移动端（390px）无横向滚动。
- Claude Code 与 OpenCode 均能读取 `AGENTS.md` 与 `.agents/skills/`。

---

## 14. 最终交付清单

实施完成后，请汇报：

- [ ] 完整项目目录（见 §3）。
- [ ] `package.json`、`pnpm-lock.yaml`、`skills-lock.json`。
- [ ] Vite（含 Vitest）、Tailwind、shadcn（Base UI）配置。
- [ ] `jsconfig.json` 与 `@/*` 别名。
- [ ] React Router 与全局 Providers（TanStack Query）。
- [ ] Axios、TanStack Query、Zustand / storeFactory 基础设施。
- [ ] Light / Dark / System 主题、首屏防闪烁、`theme-color` 同步。
- [ ] 三层设计 token 与自托管字体。
- [ ] 通用组件（见 §6）。
- [ ] 示例页面（见 §5.4）。
- [ ] Vitest + Testing Library 与 Playwright 配置及示例。
- [ ] `AGENTS.md`（中文，权威规则）。
- [ ] `.agents/skills/` 实体与 `.claude/skills/` 软链，Skills 已验证。
- [ ] `docs/DESIGN.md`、`docs/ARCHITECTURE.md`、`docs/COMPONENTS.md`。
- [ ] README 和 `.env.example`。

最后执行验收命令，并明确报告：

- 实际执行了哪些命令。
- 哪些命令通过或失败。
- 哪些功能尚未完成。
- Claude Code 与 OpenCode 的 Skills 是否分别验证成功。

**重要：不要只生成文档和空目录。目标是交付一个真正可以安装、启动、开发、构建和继续扩展的
React 项目模板。**

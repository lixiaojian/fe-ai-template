# React 通用前端模板实施规范

> 本文档用于交给本地 Claude Code
> 实施项目。请先阅读完整规范，再检查当前工作目录；如果目录已有项目内容，先识别并保留有效配置，不要直接覆盖。
>
> **项目目标：** 构建一个可复用、适合 AI 辅助开发的通用 React SPA
> 模板，兼容 Claude Code 与 OpenCode。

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
- 使用 **shadcn/ui**，优先采用 Radix UI 基础组件。
- 使用 ES Modules。
- 不引入 Next.js、Remix 等全栈框架。
- 不引入其他 CSS 框架替代 Tailwind CSS。
- 不要未经确认更换本规范指定的核心技术栈。
- 使用依赖的稳定版本，并确保依赖版本彼此兼容。
- shadcn/ui 生成组件必须使用 `.jsx`，配置 `components.json` 中
  `tsx: false`。

如果当前目录已有代码、配置或用户自定义内容，先检查再修改；不得为了符合模板而无差别删除现有文件。

---

## 2. 技术栈

分类 技术 用途

---

UI 框架 React 页面与组件
构建工具 Vite 开发服务器与生产构建
语言 JavaScript / JSX 应用开发
CSS Tailwind CSS v4 样式系统
UI 组件 shadcn/ui + Radix UI 可定制基础组件
图标 lucide-react 图标
路由 React Router SPA 路由
服务端状态 TanStack Query 请求缓存与异步状态
客户端全局状态 Zustand 跨组件客户端状态
HTTP Axios HTTP 请求封装
表单 React Hook Form 表单状态管理
数据校验 Zod 运行时数据校验
表格 TanStack Table 数据表格能力
图表 Recharts 数据可视化
日期 date-fns 日期处理
单元/组件测试 Vitest + Testing Library 测试
E2E 测试 Playwright 浏览器端测试
代码规范 ESLint + Prettier 代码质量与格式

### 2.1 状态管理边界

- TanStack Query 管理服务端数据、缓存、请求状态和失效刷新。
- Zustand
  仅管理确实需要跨组件共享的客户端状态，例如主题、侧边栏状态或用户界面偏好。
- 组件内部状态优先使用 React `useState` / `useReducer`。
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
│   └── skills/                    # Claude Code / OpenCode 共用 Skills
├── .claude/
│   └── rules/                     # Claude Code 专属规则（按需）
├── .opencode/
│   └── agents/                    # OpenCode 专属 Agent（按需）
├── public/
│   ├── images/
│   └── favicon.svg
├── src/
│   ├── app/
│   │   ├── App.jsx
│   │   ├── router.jsx
│   │   └── providers/
│   │       ├── QueryProvider.jsx
│   │       └── ThemeProvider.jsx
│   ├── assets/
│   │   ├── images/
│   │   └── icons/
│   ├── components/
│   │   ├── ui/                    # shadcn/ui 组件源码
│   │   ├── common/                # 跨业务通用组件
│   │   └── layout/                # 应用布局组件
│   ├── features/
│   │   └── example/
│   │       ├── components/
│   │       ├── hooks/
│   │       ├── pages/
│   │       ├── services/
│   │       └── utils/
│   ├── hooks/                     # 跨业务通用 Hooks
│   ├── lib/                       # 第三方库封装和基础设施
│   │   ├── axios.js
│   │   ├── query-client.js
│   │   └── utils.js
│   ├── services/                  # 全局 API 服务
│   ├── stores/                    # Zustand stores
│   ├── styles/
│   │   ├── globals.css
│   │   └── themes.css
│   ├── utils/                     # 通用纯函数
│   └── main.jsx
├── tests/
│   ├── unit/
│   ├── e2e/
│   └── fixtures/
├── docs/
│   ├── DESIGN.md
│   ├── ARCHITECTURE.md
│   └── COMPONENTS.md
├── AGENTS.md
├── CLAUDE.md                     # 仅在确有必要时保留轻量入口
├── README.md
├── components.json
├── jsconfig.json
├── vite.config.js
├── eslint.config.js
├── package.json
└── index.html
```

### 3.1 目录职责

---

目录 职责 约束

---

`components/ui` shadcn/ui 基础组件 保持组件可组合，不放业务逻辑

`components/common` 跨业务通用组件 不依赖具体业务模块

`components/layout` Header、Sidebar、页面容器等 不直接处理业务 API

`features` 业务功能模块 模块内部尽量自包含

`services` 全局 API 服务 不包含 UI 逻辑

`stores` 全局客户端状态 不存储服务端缓存副本

`hooks` 跨业务通用 Hooks 业务专属 Hook 放对应 feature

`lib` Axios、Query 不作为随意堆放代码的目录
Client、工具库封装

`utils` 通用纯函数 避免与 `lib` 职责重复
------------------------------------------------------------------------------------

业务模块只有在复杂度真实增加时才拆分目录，不要为了形式而过度分层。

---

## 4. 工程初始化与配置

### 4.1 创建项目

如果当前目录不是已有项目，使用 Vite 的 React JavaScript 模板初始化：

```bash
npm create vite@latest . -- --template react
npm install
```

如果目录已有项目，先审查
`package.json`、配置文件和源码，不要重新初始化覆盖。

### 4.2 Tailwind CSS v4

安装：

```bash
npm install tailwindcss @tailwindcss/vite
```

在 `vite.config.js` 中配置 React、Tailwind Vite 插件和 `@` 别名：

```javascript
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
    plugins: [react(), tailwindcss()],
    resolve: {
        alias: {
            '@': path.resolve(__dirname, './src'),
        },
    },
});
```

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

选择 Radix UI 作为基础组件体系。确认 `components.json` 至少满足：

```json
{
    "tsx": false,
    "rsc": false
}
```

保留 CLI 生成的其他有效字段，不要用上述片段覆盖完整配置。

生成组件必须为 `.jsx`，并遵循项目的 `@` 路径别名。

建议先安装常用组件，不要一次性引入整个组件集合：

```bash
npx shadcn@latest add \
  button input textarea label card badge dialog \
  dropdown-menu select checkbox radio-group switch \
  tabs tooltip popover calendar table skeleton sonner
```

如果当前 shadcn CLI 的组件名称或安装参数发生变化，以 CLI
帮助和官方文档为准，并在实施记录中说明调整。

### 4.5 建议安装的依赖

```bash
# 路由
npm install react-router

# 请求和状态
npm install axios @tanstack/react-query zustand

# 表单和校验
npm install react-hook-form zod @hookform/resolvers

# 表格和图表
npm install @tanstack/react-table recharts

# 图标和日期
npm install lucide-react date-fns

# 代码规范
npm install -D eslint prettier eslint-config-prettier
npm install -D eslint-plugin-react eslint-plugin-react-hooks
npm install -D eslint-plugin-react-refresh
npm install -D prettier-plugin-tailwindcss

# 测试
npm install -D vitest jsdom
npm install -D @testing-library/react
npm install -D @testing-library/jest-dom
npm install -D @testing-library/user-event
npm install -D @playwright/test
```

根据所选 shadcn 组件及项目实际情况补充其 peer
dependencies。不要重复安装依赖。

### 4.6 package.json scripts

提供至少以下脚本：

```json
{
    "scripts": {
        "dev": "vite",
        "build": "vite build",
        "preview": "vite preview",
        "lint": "eslint .",
        "lint:fix": "eslint . --fix",
        "format": "prettier --write .",
        "format:check": "prettier --check .",
        "test": "vitest",
        "test:run": "vitest run",
        "test:e2e": "playwright test"
    }
}
```

确保 ESLint、Prettier、Vitest 和 Playwright
配置与脚本真实匹配。不要只添加脚本而不提供对应配置。

---

## 5. UI 设计系统

UI 设计系统是模板的核心资产。所有页面和组件应遵循 `docs/DESIGN.md`。

### 5.1 设计原则

- 视觉简洁、层次清晰、信息易读。
- 设计服务于内容和用户任务，不为装饰牺牲可用性。
- 不使用千篇一律的 AI 默认页面风格。
- 统一颜色、字体、间距、圆角、阴影和动效。
- 兼顾桌面端和移动端。
- 支持 Light / Dark 两种主题。
- 优先使用设计 Token，不随意散落任意 CSS 数值。
- 确保键盘可操作、焦点状态清晰、颜色对比度合理。

### 5.2 DESIGN.md 内容

创建 `docs/DESIGN.md`，至少定义：

---

领域 内容

---

Color Primary、Secondary、Destructive、Muted、Background、Foreground、Border

Typography 字体族、字号、字重、行高

Spacing 基础间距尺度

Radius 小、中、大圆角

Shadow Card、Dropdown、Dialog 阴影层级

Layout Container、Grid、Breakpoint

Components Button、Input、Card、Dialog、Table 等视觉规则

Interaction Hover、Focus、Active、Disabled、Loading

Motion 动画时长、缓动曲线、减少动态效果

Theme Light / Dark 主题映射

Accessibility 键盘操作、ARIA、对比度、焦点可见性
------------------------------------------------------------------------------------------------------------

颜色建议使用 OKLCH，并通过 CSS Variables 与 shadcn
主题变量统一管理。变量命名必须与实际 shadcn 版本和生成组件保持一致。

### 5.3 主题能力

实现：

- Light / Dark / System 三种模式。
- 主题选择持久化。
- 首次加载尽可能避免主题闪烁。
- 主题变量集中维护。
- 不在业务组件中硬编码主题颜色。

### 5.4 示例页面

模板至少包含：

1.  **Dashboard**：统计卡片、图表、活动列表。
2.  **Components**：展示常用 shadcn 组件及状态。
3.  **Data Table**：搜索、排序、分页、行选择、操作菜单。
4.  **Form**：表单校验、错误提示、提交状态。
5.  **Settings**：用户偏好、主题设置。
6.  **Login**：登录表单示例。
7.  **404**：未找到页面。
8.  **403**：无权限页面。
9.  **Empty State**：空状态示例。

这些页面既是模板演示，也是后续 AI
实现新功能时可参考的代码样例。不要将示例页面伪装成真实业务功能。

---

## 6. 通用组件建设

优先沉淀有明确复用价值的组件：

- `PageContainer`
- `PageHeader`
- `DataTable`
- `ConfirmDialog`
- `SearchForm`
- `EmptyState`
- `LoadingState`
- `ErrorState`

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

创建统一 Axios 实例，至少支持：

- `baseURL` 从环境变量读取。
- 合理的请求超时。
- 统一请求和响应拦截器。
- 统一错误处理。
- 预留 Token 注入和刷新机制，但不要实现不必要的复杂认证流程。
- 不在 React 展示组件中直接创建 Axios 实例。
- API 函数集中管理，页面通过 Hook 或服务层调用。

提供 `.env.example`，不得提交真实密钥或 Token。

### 7.2 TanStack Query

- 在应用 Provider 中创建 QueryClient。
- 集中配置默认 staleTime、retry 等合理策略。
- 查询和 mutation 按业务语义组织。
- mutation 成功后明确处理缓存失效或更新。
- 页面展示 Loading、Error、Empty 状态。

### 7.3 Zustand

- 只存放跨组件共享的客户端状态。
- Store 按领域拆分。
- 避免建立一个无限膨胀的全局 Store。
- 对需要持久化的状态明确选择持久化范围，避免保存敏感数据。

---

## 8. Agent Skills 清单与安装

目标是让 Claude Code 和 OpenCode 尽可能共用一份 Skill
文件，减少重复维护。

### 8.1 建议 Skills

Skill 职责 优先级

---

`frontend-design` 页面视觉设计与实现指导 P0
`ui-ux-pro-max` 设计系统、风格与 UX 方案 P0
`shadcn` shadcn 组件查询、安装与组合 P0
`web-design-guidelines` UI、可访问性和响应式审查 P1
`vercel-react-best-practices` React 性能与开发最佳实践 P1
`vercel-composition-patterns` React 组件组合模式 P1
`emil-design-eng` 动效与微交互 P2

Skills 是按任务触发的专项知识，不是每次任务都必须全部加载。

### 8.2 通用目录

优先采用项目级：

```text
.agents/skills/
```

安装前先核对当前 Claude Code、OpenCode 和 `skills` CLI
版本对通用目录的支持情况。如果某个工具版本不能识别
`.agents/skills/`，再使用其官方支持的项目级目录或链接方案；不要未经验证就复制多份
Skill。

### 8.3 安装命令参考

先查看 CLI 参数：

```bash
npx skills add --help
```

尝试安装：

```bash
npx skills add anthropics/skills \
  --skill frontend-design -a claude-code -a opencode

npx skills add shadcn/ui \
  --skill shadcn -a claude-code -a opencode

npx skills add vercel-labs/agent-skills \
  --skill web-design-guidelines -a claude-code -a opencode

npx skills add vercel-labs/agent-skills \
  --skill vercel-react-best-practices -a claude-code -a opencode

npx skills add vercel-labs/agent-skills \
  --skill vercel-composition-patterns -a claude-code -a opencode
```

UI UX Pro Max 使用独立 CLI。先查看当前仓库 README 和 CLI
帮助，再按当前版本安装：

```bash
npm install -g ui-ux-pro-max-cli
uipro --help
```

根据 CLI 支持情况分别初始化 Claude Code、OpenCode 或通用 Agent Skills
目录。避免同一个 Skill 被重复安装到多个位置。

Emil Design Engineering 为可选 Skill，先检查仓库中实际的 Skill
名称，再安装，不要猜测名称。

### 8.4 安装验证

- 检查每个 Skill 目录中是否存在 `SKILL.md`。
- 阅读 Skill 的 frontmatter，确认名称和描述有效。
- 确认 Skill 中的脚本、资源路径和依赖完整。
- 分别启动 Claude Code 和 OpenCode，验证可以发现项目 Skills。
- 在 README 中记录安装和验证方式。
- 不要把无法验证的兼容性写成已支持。

---

## 9. AI 开发规范：AGENTS.md

在项目根目录创建 `AGENTS.md`，作为 Claude Code 和 OpenCode
共享的项目规则。

建议内容：

```markdown
# AGENTS.md

## 1. Project Overview

This is a reusable React SPA starter template.

Technology stack:

- React
- Vite
- JavaScript (ES Modules)
- Tailwind CSS v4
- shadcn/ui
- React Router
- TanStack Query
- Zustand

Do not introduce Next.js, TypeScript, or another UI framework
unless explicitly requested.

## 2. Language Rules

- Use JavaScript and JSX.
- Do not create .ts or .tsx files.
- Use ES Modules.
- Use JSDoc when type hints or API documentation are useful.
- Use Zod for runtime data validation when appropriate.

## 3. Component Rules

- Prefer existing shadcn/ui components.
- Reuse existing shared components.
- Do not duplicate components with the same purpose.
- Keep UI components independent from business logic.
- Prefer composition over excessive boolean props.
- Keep component APIs small and semantic.

## 4. Styling Rules

- Use Tailwind CSS v4.
- Use shadcn CSS variables and design tokens.
- Do not introduce another CSS framework.
- Avoid arbitrary values when design tokens already exist.
- Avoid excessive inline styles.
- Support responsive layouts and light/dark themes.

## 5. Architecture Rules

- Put shadcn components in components/ui.
- Put reusable components in components/common.
- Put layout components in components/layout.
- Keep business modules inside features.
- Put API requests in services.
- Put global client state in stores.
- Put cross-feature hooks in hooks.
- Keep feature-specific logic inside its feature.

## 6. State Management

- Use TanStack Query for server state.
- Use Zustand for shared client state.
- Use local React state for component-level state.
- Do not duplicate server data in Zustand.

## 7. API Rules

- Use the shared Axios instance.
- Centralize authentication and error handling.
- Do not call Axios directly inside presentation components.
- Keep API functions separate from UI components.

## 8. UI Design Rules

Before implementing a new page:

1. Understand the page purpose and primary user task.
2. Define the visual hierarchy.
3. Reuse the project's design tokens.
4. Check existing components before creating new ones.
5. Consider loading, empty, error and disabled states.
6. Consider responsive behavior and accessibility.

Follow docs/DESIGN.md.

## 9. Code Quality

- Keep components focused and readable.
- Avoid unnecessary abstractions.
- Extract duplicated logic into reusable functions.
- Avoid unnecessary dependencies.
- Handle loading and error states explicitly.
- Remove unused imports and dead code.

## 10. Workflow

For new features:

1. Inspect the existing project structure.
2. Understand requirements and constraints.
3. Identify reusable components and hooks.
4. Plan the implementation when the task is non-trivial.
5. Implement the feature.
6. Run lint and relevant tests.
7. Run production build when appropriate.
8. Summarize changed files and verification results.

Never claim a command or test passed unless it was actually executed.
```

### 9.1 规则分层

- `AGENTS.md`：Claude Code 与 OpenCode 共用的项目规则。
- `.agents/skills/`：通用专项 Skills。
- `CLAUDE.md`：如确有必要，只保留 Claude
  专属补充或指向共享规则的轻量入口。
- `.claude/rules/`：仅放 Claude Code 专属规则。
- `.opencode/agents/`：仅放 OpenCode 专属 Agent 配置。
- `docs/`：设计规范、架构和组件文档。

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
9.  **验证**：执行 lint、相关测试和生产构建；必要时使用 Playwright
    检查浏览器效果。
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
- shadcn/ui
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

1. 检查 ESLint。
2. 运行相关测试。
3. 检查页面响应式和交互状态。
4. 使用浏览器验证关键流程（如环境允许）。
5. 总结实现内容和遗留问题。
```

---

## 11. 测试与质量要求

### 11.1 Vitest

- 配置 `jsdom` 环境。
- 配置 Testing Library。
- 提供至少一个示例组件测试。
- 测试脚本必须可以在无交互模式下执行。
- 不要为了追求覆盖率而编写没有价值的测试。

### 11.2 Playwright

- 配置至少一个基础 E2E 示例。
- 验证应用可以正常打开。
- 验证路由跳转和关键交互。
- 提供浏览器安装说明。
- 不要将未执行的 E2E 测试标记为通过。

### 11.3 完成验收命令

```bash
npm run lint
npm run test:run
npm run build
```

Playwright 浏览器环境就绪后再执行：

```bash
npm run test:e2e
```

---

## 12. README 要求

README 至少包含：

1.  项目介绍和技术栈。
2.  Node.js 版本要求。
3.  安装依赖和启动命令。
4.  环境变量配置说明。
5.  项目目录结构。
6.  shadcn/ui 组件添加方式。
7.  主题切换方式。
8.  测试、Lint 和 Build 命令。
9.  Claude Code / OpenCode Skills 安装与验证方式。
10. AI 开发规范文档入口。

提供 `.env.example`，只放变量名和示例占位值，不放真实密钥。

---

## 13. 实施顺序

请按阶段实施，每个阶段完成后检查结果。

### Phase 0：项目检查

- 检查当前目录和 Git 状态。
- 检查 Node.js、npm/pnpm 版本。
- 检查已有代码和配置。
- 给出实施计划；如果存在可能破坏用户内容的操作，先询问。

### Phase 1：基础工程

- 创建或整理 Vite + React JavaScript 工程。
- 配置 Tailwind CSS v4。
- 配置路径别名。
- 初始化 shadcn/ui，确保生成 JSX。
- 安装并配置基础依赖。
- 配置路由、Provider、Axios、Query 和 Zustand。
- 配置 ESLint、Prettier、Vitest 和 Playwright。

### Phase 2：设计系统与通用组件

- 建立 CSS 主题 Token。
- 实现 Light / Dark / System 主题。
- 创建 `docs/DESIGN.md`。
- 创建 `docs/COMPONENTS.md`。
- 建立必要的通用组件。
- 确保组件有清晰示例。

### Phase 3：示例页面

- Dashboard。
- Components Showcase。
- Data Table。
- Form。
- Settings。
- Login。
- 403、404 和 Empty State。

### Phase 4：AI 工程化

- 创建 `AGENTS.md`。
- 配置通用 Skills。
- 验证 Claude Code 和 OpenCode 的 Skill 发现能力。
- 创建 `docs/ARCHITECTURE.md`。
- 完善 README。

### Phase 5：验收

- 安装依赖成功。
- 开发服务器可以启动。
- 主要页面可以访问。
- Light / Dark 主题正常。
- shadcn 组件正常工作。
- ESLint 无未解决错误。
- Vitest 测试通过。
- Vite 生产构建通过。
- Playwright 基础测试在环境允许时通过。
- Claude Code 和 OpenCode 均能读取共享规则；Skills
  兼容性经过实际验证。

---

## 14. 最终交付清单

实施完成后，请汇报：

- [ ] 完整项目目录。
- [ ] `package.json` 和锁文件。
- [ ] Vite、Tailwind、shadcn 配置。
- [ ] React Router 和全局 Providers。
- [ ] Axios、TanStack Query、Zustand 基础设施。
- [ ] Light / Dark / System 主题。
- [ ] 通用组件。
- [ ] 示例页面。
- [ ] Vitest 和 Playwright 配置及示例。
- [ ] `AGENTS.md`。
- [ ] `.agents/skills/` 及 Skills 验证结果。
- [ ] `docs/DESIGN.md`。
- [ ] `docs/ARCHITECTURE.md`。
- [ ] `docs/COMPONENTS.md`。
- [ ] README 和 `.env.example`。

最后执行验收命令，并明确报告： - 实际执行了哪些命令。 -
哪些命令通过或失败。 - 哪些功能尚未完成。 - Claude Code 与 OpenCode 的
Skills 是否分别验证成功。

**重要：不要只生成文档和空目录。目标是交付一个真正可以安装、启动、开发、构建和继续扩展的
React 项目模板。**

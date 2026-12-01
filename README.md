# fe-template

可复用的通用 React SPA 模板。单入口构建，通过路由前缀区分多个应用，内置设计系统、
明暗主题、请求层、表单与表格能力，以及 AI Agent 规则与 Skills。

## 技术栈

- React 19 + react-router v8
- TanStack Query 5（服务端状态）+ Zustand 5（客户端状态）
- Tailwind CSS v4（统一样式体系）
- [shadcn/ui](https://ui.shadcn.com/) Base UI 版（共享组件放 `src/components/ui`）
- TanStack Table 9（表格）、Recharts（图表）、date-fns（日期）
- React Hook Form + Zod（表单与校验）
- axios（`src/lib/axios.js`）
- Vite 8（rolldown 构建）
- Vitest + Testing Library（单元 / 组件）、Playwright（E2E）
- ESLint 10 + Prettier
- pnpm

## 快速开始

要求 Node `^22.22.0 || >=24`（见 `package.json` 的 `engines`）——这是 react-router v8 的下限，
同时满足 ESLint 10 的要求，且排除了已 EOL 的 Node 20 / 23。

```bash
pnpm install
cp .env.example .env   # 按需填写环境变量
pnpm dev
```

开发地址：

- 示例应用：`http://localhost:5173/app1/dashboard`
- 登录页示例：`http://localhost:5173/login`
- 应用二：`http://localhost:5173/app2/`

## 常用命令

| 命令                | 说明                                 |
| ------------------- | ------------------------------------ |
| `pnpm dev`          | 启动开发服务器（默认端口 5173）      |
| `pnpm devPrd`       | 以 production 模式启动开发服务器     |
| `pnpm build`        | 生产构建，输出到 `build/`            |
| `pnpm buildPre`     | 预发布构建（`--mode preproduction`） |
| `pnpm preview`      | 预览生产构建                         |
| `pnpm lint`         | 运行 ESLint                          |
| `pnpm lint:fix`     | 自动修复 ESLint 问题                 |
| `pnpm format`       | 运行 Prettier 格式化                 |
| `pnpm format:check` | 检查格式（不写入）                   |
| `pnpm test`         | 单元测试（监听模式）                 |
| `pnpm test:run`     | 单元测试跑一次（CI 用）              |
| `pnpm test:e2e`     | Playwright E2E                       |

环境变量按 mode 加载：`.env` 通用，`.env.production` / `.env.preproduction` 按 mode 覆盖
（`envDir` 已指向仓库根，见 `vite.config.js`）。

E2E 首次运行需下载浏览器：

```bash
pnpm exec playwright install chromium
```

## 环境变量

复制 `.env.example` 为 `.env`（`.env` 已忽略，不入库）：

| 变量                                     | 说明                                             |
| ---------------------------------------- | ------------------------------------------------ |
| `VITE_API_BASE_URL`                      | 网关地址；留空则请求走同源相对路径               |
| `VITE_PASSPORT_URL`                      | 登录页地址；留空则登录态错误码不自动跳转         |
| `VITE_AUTH_ERROR_CODES`                  | 触发跳转登录的错误码，逗号分隔，如 `170,172,174` |
| `VITE_CSRF_COOKIE` / `VITE_UCSRF_COOKIE` | CSRF cookie 名；留空则不注入对应请求头           |

## 目录说明

```
├── src/
│   ├── index.html       # 唯一入口 HTML（含首屏主题脚本）
│   ├── main.jsx         # 入口脚本
│   ├── app/             # 应用壳：App.jsx、路由、Providers、404
│   ├── components/
│   │   ├── ui/          # shadcn 组件（按语义分类，index.js 统一导出）
│   │   ├── common/      # 跨业务通用组件（ThemeToggle / ConfirmDialog 等）
│   │   └── layout/      # PageContainer / PageHeader
│   ├── features/
│   │   ├── app1/        # 示例应用：pages / components / hooks / services
│   │   └── app2/        # 应用二占位
│   ├── hooks/           # 跨业务 hooks（use-theme）
│   ├── lib/             # axios / query-client / env / urls 等基础设施
│   ├── stores/          # Zustand stores
│   ├── styles/          # globals.css / themes.css / utilities.css
│   └── utils/           # 通用纯函数
├── tests/e2e/           # Playwright 用例
├── docs/                # DESIGN / ARCHITECTURE / COMPONENTS
├── scripts/             # Vitest setup
├── .agents/skills/      # AI skill 实体（见下方「AI Agent 配置」）
├── vite.config.js       # Vite 配置（含 Vitest 配置）
└── components.json      # shadcn/ui 配置
```

## 路径别名

统一使用 `@/*` → `src/*`：

```js
import { Button, DataTable } from '@/components/ui';
import { useTheme } from '@/hooks/use-theme.js';
import { queryClient } from '@/lib/query-client.js';
```

## 主题切换

支持浅色 / 深色 / 跟随系统三态，入口在顶栏右侧，`Settings` 页也提供同一组选项。

- 偏好保存在 `localStorage` 的 `fe-template-theme` 键；
- 首屏由 `src/index.html` 的内联脚本在样式前应用，避免闪白；
- 颜色全部来自 `src/styles/themes.css` 的三层 token，业务组件不做主题判断；
- 实现见 `src/hooks/use-theme.js`，视觉规范见 `docs/DESIGN.md`。

## 请求层

- `src/lib/env.js`：环境变量访问入口（Node 环境下有兜底）。
- `src/lib/urls.js`：站点地址，由环境变量注入。
- `src/lib/axios.js`：axios 实例 + 拦截器（CSRF 注入、Bearer 扩展点、form-urlencoded 序列化、登录态跳转）。
- `src/lib/query-client.js`：TanStack Query 全局配置（缓存、重试策略）。
- `src/lib/poll.js`：通用轮询工具，数据获取通过 `fetcher` 注入。
- `src/lib/storeFactory.js`：异步加载型 Zustand store 的样板切片。

## 添加 shadcn/ui 组件

项目使用 JavaScript，已配置 `components.json` 的 `tsx: false`。

```bash
npx shadcn add button
pnpm format   # 上游产物用双引号 / 2 空格 / 无分号，与本仓库 Prettier 配置不符，必须格式化
```

组件会安装到 `src/components/ui/general/` 下，所有应用都可以引用。

两点注意：

- 新组件落地后不跑 `pnpm format`，`pnpm lint` 会因 prettier 规则直接报错。
- 对**已存在**的组件执行 `add`（如 `button`）会用上游版本覆盖本仓库的定制（尺寸变体、JSDoc 头等），
  改动前先 `git diff` 确认。

`general/` 只是 CLI 的默认落点；新组件不属于通用类时的归类规则与收尾步骤见
`src/components/ui/AGENTS.md`。

## 文档

- [`docs/DESIGN.md`](docs/DESIGN.md)：颜色、字体、间距、圆角、阴影、动效与无障碍规范。
- [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md)：分层、数据流、状态边界、请求层与扩展指引。
- [`docs/COMPONENTS.md`](docs/COMPONENTS.md)：组件清单、Props 与使用示例。
- [`AGENTS.md`](AGENTS.md)：改代码时的强制约束。

## AI Agent 配置

本仓库的 AI skill 采用「**实体集中存放 + 各工具软链接入**」：skill 实体放 `.agents/skills/`（随仓库分发），各 agent 工具在自己的配置目录里用符号链接指过来。

`.agents/skills/` 是 [Agent Skills](https://agentskills.io) 生态的跨客户端约定——规范本身只定义 skill 目录**内部**的结构（`SKILL.md` + 可选 `scripts/`、`assets/`），并不规定放在哪。Codex、OpenCode 把它当原生查找路径直接扫；**Claude Code 不扫 `.agents/`，只认 `.claude/skills/`**，所以需要软链把实体接进来（官方支持这种写法，多个位置指向同一目标时只加载一次）。

`.claude/skills/` 下的软链**随仓库入库**（`.gitignore` 里用 `.claude/*` + `!.claude/skills` 精确放行），clone 后开箱可用，无需手动重建。`.claude/` 的其余内容（`settings.local.json`、`history` 等）仍属本机配置，不入库。仓库根的 `AGENTS.md` 三个工具都原生读取。

**新增 skill 时**：实体一律放 `.agents/skills/<name>/SKILL.md`，再在 `.claude/skills/` 下建相对路径软链，并把软链一并提交：

```bash
mkdir -p .agents/skills/<name>
ln -s ../../.agents/skills/<name> .claude/skills/<name>
git add .agents/skills/<name> .claude/skills/<name>
```

不要把实体直接放进 `.claude/skills/`，那样只有 Claude Code 能用。

> Windows 上 git 需开启 `core.symlinks`（安装时默认问过一次），否则软链会以普通文本文件检出。

**验证方式**：每个 skill 目录下应存在 `SKILL.md`，frontmatter 含有效的 `name` / `description`；
在 Claude Code 中执行 `/` 查看 skill 列表是否出现对应项，OpenCode 启动后检查其项目 skills 列表。

## 注意事项

改代码时的强制约束（构建产物、组件分流、Tailwind 工具类、Playwright 产物清理等）见 `AGENTS.md`。

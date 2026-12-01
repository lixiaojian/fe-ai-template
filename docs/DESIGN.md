# 设计系统

本模板的视觉规则集中在这里。所有取值来自 `src/styles/themes.css` 的 token，
**不要在组件里硬编码色值、间距或圆角**。

## Color

三层结构，改一处即可全站生效：

```
原始色板 --c-*  →  zone token（业务代码用）  →  shadcn 语义 token
```

| 用途           | 亮色      | 暗色      | 工具类                                      |
| -------------- | --------- | --------- | ------------------------------------------- |
| 页面底         | `#f4f5f7` | `#101010` | `bg-background`                             |
| 卡片 / 区块    | `#ffffff` | `#1a1a1a` | `bg-card`                                   |
| hover / 次级面 | `#eef0f3` | `#242424` | `bg-muted` / `bg-card-hover`                |
| 输入框         | `#f7f8fa` | `#1f1f1f` | `bg-soft`                                   |
| 主色           | `#3860f4` | `#3860f4` | `bg-primary` / `text-brand`                 |
| 主色文字       | `#2b4fd8` | `#8aa4ff` | `text-brand-text`                           |
| 危险           | `#c62828` | `#e63946` | `bg-destructive` / `text-danger-text`       |
| 成功           | `#157f45` | `#2ecc71` | `text-success`                              |
| 警告           | `#996200` | `#f5a623` | `text-warning`                              |
| 正文           | `#101010` | `#ffffff` | `text-foreground` / `text-(--text)`         |
| 二级文字       | `#4b5563` | `#b3b3b3` | `text-muted-foreground` / `text-(--text-2)` |
| 三级文字       | `#5f6773` | `#8b8b8b` | `text-(--text-3)`                           |
| 边框           | `#e4e6eb` | `#2e2e2e` | `border-line`                               |

**对比度**：正文文字对三种表面均 ≥ 4.5:1；`text-3` 在 hover 面上约 4.5–4.6，
属既有的弱化档位，不要继续用它承载关键信息。

颜色格式统一用 hex，配 `--c-*` 注释说明用途与对比度。要改成 OKLCH 只需替换 `themes.css`
中的字面值，其余映射层不用动。

## Typography

- 字体族：`--font-sans`（系统字体栈，含 PingFang SC / Microsoft YaHei）。
- 字号：`text-xs` 12 / `text-sm` 14 / `text-base` 16 / `text-xl` 20 / `text-2xl` 24。
  正文默认 `text-sm`。
- 字重：正文 400，强调 500，标题 600（`font-semibold`）。
- 行高：由 Tailwind 默认值提供，长文本用 `leading-relaxed`。

## Spacing

Tailwind 默认 4px 基准（`gap-1` = 4px）。本模板约定的间距档位：

| 场景         | 取值                           |
| ------------ | ------------------------------ |
| 行内元素间距 | `gap-1` ~ `gap-2`              |
| 表单项之间   | `gap-4` ~ `gap-5`              |
| 卡片内区块   | `gap-4`                        |
| 页面区块之间 | `gap-6`                        |
| 页面外边距   | `px-4 sm:px-6 lg:px-8`，`py-6` |

页面级容器统一用 `PageContainer`，不要自己写 `mx-auto max-w-*`。

## Radius

**圆角全部为 0**（平面直角风格）。`@theme inline` 中已把 `--radius-sm` 至 `--radius-3xl`
全部固定为 `0px`，因此 `rounded-md` / `rounded-xl` 等类名渲染出来都是直角。
需要圆角区块时不要绕过这套 token 写 `rounded-[4px]`。

例外：`Switch` 的开关轨道、`Avatar` 类圆形元素用 `rounded-full`。

## Shadow

| 场景                               | token                                  | 亮色                           | 暗色                          |
| ---------------------------------- | -------------------------------------- | ------------------------------ | ----------------------------- |
| 弹层（Dialog / Tooltip / Popover） | `shadow-(--shadow-pop)`                | `0 4px 12px rgb(0 0 0 / 0.12)` | `0 4px 12px rgb(0 0 0 / 0.4)` |
| 卡片                               | 无阴影，用 `ring-1 ring-foreground/10` | —                              | —                             |

暗底上阴影几乎不可见，层次主要由表面色差与边框承担。

## Layout

- 内容最大宽度：`--container-content: 1400px`，对应 `max-w-(--container-content)`。
- `PageContainer` 默认宽度即此值；全宽表格传 `fluid`。
- 栅格：`Row` / `Col` 组件，24 列（`grid-cols-24`），断点 `sm/md/lg/xl/2xl`。
- 断点沿用 Tailwind 默认：640 / 768 / 1024 / 1280 / 1536。

## Components

| 组件             | 视觉规则                                                                    |
| ---------------- | --------------------------------------------------------------------------- |
| Button           | 高度 40 / 36（sm）/ 44（lg）；`text-sm font-medium`；禁用态 `opacity-50`    |
| Input / Textarea | 高 40；背景 `bg-soft`；边框 `border-input`；聚焦时 `ring-3 ring-ring/50`    |
| Card             | 背景 `bg-card`；`ring-1 ring-foreground/10`；内边距由 `--card-spacing` 控制 |
| Dialog           | 遮罩 `bg-(--overlay)` + 模糊；内容 `bg-card`，最大高度 `calc(100vh - 8rem)` |
| Table            | 表头 `h-10`、`text-foreground`；单元格 `px-2`；行高随内容                   |
| Badge            | `text-xs font-semibold`；状态标识优先用 `secondary` / `outline`             |

## Interaction

| 状态     | 表现                                                                  |
| -------- | --------------------------------------------------------------------- |
| Hover    | 背景切换为 `bg-muted` / `bg-card-hover`，文字提亮一档                 |
| Focus    | `ring-3 ring-ring/50`（输入类）、`ring-2 ring-ring`（按钮），必须可见 |
| Active   | 主色按钮压深一档（`bg-brand-lo`）                                     |
| Disabled | `opacity-50` + `cursor-not-allowed`，不响应 hover                     |
| Loading  | 按钮保留宽度只换文案（`保存中…`），或图标 `animate-spin`              |

## Motion

- 时长：微交互 150ms，弹层进出 200ms，抽屉 450ms。
- 缓动：默认 `ease-in-out`；抽屉等大幅位移用 `cubic-bezier(0.32, 0.72, 0, 1)`。
- **必须尊重 `prefers-reduced-motion`**：`utilities.css` 的 `shimmer` 已内置静态回退，
  新增动画时按同样方式处理。

## Theme

- 三态：浅色 / 深色 / 跟随系统，状态见 `src/hooks/use-theme.js`。
- 亮色为 `:root` 默认值，深色在 `.dark` 下覆盖**原始色板**；映射层只写一次。
- 首屏由 `src/index.html` 的内联脚本在样式前打上 `html.dark`，避免闪白。
- 组件里用 `dark:` 变体只处理「同一 token 无法表达」的差异（如输入框禁用态透明度），
  颜色本身一律走 token。

## Accessibility

- 键盘可达：所有交互元素可 Tab 聚焦，弹层支持 Esc 关闭与焦点回收。
- ARIA：图标按钮必须有 `aria-label`；表单项的 `label` 通过 `htmlFor` 关联；状态用 `role="status"` / `role="alert"`。
- 对比度：正文 ≥ 4.5:1；大字号与小图标可放宽到 3:1。
- 焦点环不可移除：`focus-visible` 样式必须保留可见轮廓。
- 颜色不单独承载信息：状态除了颜色还要有文字（如 Badge 内的「运行中」）。

/**
 * @file 应用一入口
 * @description app1 是模板的示例应用：Dashboard、组件展示、数据表格、表单、用户管理、
 * 设置、空状态与错误页，通过二级路由切换。路由前缀由 src/app/App.jsx 的 `/app1/*` 提供。
 *
 *              登录页不在 AppNav 布局内：由 src/app/App.jsx 单独挂 `/login` 路由，
 *              真实项目里登录页通常也不需要导航栏。
 * @returns {JSX.Element}
 */

import { Suspense, lazy } from 'react';
import { Link, NavLink, Navigate, Route, Routes } from 'react-router';
import ThemeToggle from '@/components/common/theme-toggle/index.jsx';
import { LoadingState } from '@/components/common/loading-state.jsx';

// 示例页按需加载：Dashboard 依赖 Recharts（体积大），其余页面同理。
// 这样首屏只加载 Dashboard 之外的必要代码，切页时再取对应 chunk。
const Dashboard = lazy(() => import('./dashboard.jsx'));
const ComponentsShowcase = lazy(() => import('./components.jsx'));
const DataTableDemo = lazy(() => import('./data-table-demo.jsx'));
const FormDemo = lazy(() => import('./form-demo.jsx'));
const UserList = lazy(() => import('./user-list.jsx'));
const Settings = lazy(() => import('./settings.jsx'));
const EmptyStateDemo = lazy(() => import('./empty-state.jsx'));
const ForbiddenPage = lazy(() => import('./forbidden.jsx'));

/**
 * 应用一路由前缀，需与 src/app/App.jsx 中 `<Route path="/app1/*">` 保持一致。
 *
 * 导航与重定向都必须用带前缀的绝对路径：AppNav 渲染在 <Routes> 之外、拿不到 route
 * context，而 `<Route path="*">` 的 pathnameBase 会带上已匹配的部分。用相对路径时，
 * 在 /app1/users 上点 `to="users"` 会得到 /app1/users/users，且每点一次再追加一层；
 * 通配路由里的 `<Navigate to="users">` 更会自匹配成无限重定向。
 */
const APP_BASE = '/app1';

/** 顶部导航项。 */
const NAV_ITEMS = [
    { to: `${APP_BASE}/dashboard`, label: 'Dashboard' },
    { to: `${APP_BASE}/components`, label: 'Components' },
    { to: `${APP_BASE}/data-table`, label: 'Data Table' },
    { to: `${APP_BASE}/form`, label: 'Form' },
    { to: `${APP_BASE}/users`, label: '用户列表' },
    { to: `${APP_BASE}/settings`, label: 'Settings' },
];

/** 品牌标记：三层叠放的几何形，呼应“控制台/堆栈”的语义。 */
function BrandMark() {
    return (
        <span className="relative flex size-8 shrink-0 items-center justify-center rounded-lg bg-linear-to-br from-brand-lo to-brand shadow-[0_2px_8px_rgb(56_96_244/0.35)]">
            <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="size-4.5 text-white"
                aria-hidden="true"
            >
                <path d="M12 3 21 8l-9 5-9-5 9-5Z" />
                <path d="m3 13 9 5 9-5" />
                <path d="m3 18 9 5 9-5" />
            </svg>
            {/* 青色小点作为品牌辅助色点缀；白色图标仍压在深蓝上，保证对比度 */}
            <span className="absolute -top-0.5 -right-0.5 size-2 rounded-full bg-viz-accent ring-2 ring-background" />
        </span>
    );
}

/**
 * 渲染顶部导航。
 * @returns {JSX.Element}
 */
function AppNav() {
    return (
        <header className="sticky top-0 z-40 border-b border-line bg-background/80 backdrop-blur-xl">
            <div className="mx-auto flex w-full max-w-(--container-content) flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3 sm:h-16 sm:flex-nowrap sm:gap-y-0 sm:px-6 sm:py-0 lg:px-8">
                <Link
                    to={`${APP_BASE}/dashboard`}
                    className="flex shrink-0 items-center gap-2.5 outline-none focus-visible:rounded-md focus-visible:ring-2 focus-visible:ring-ring/60"
                >
                    <BrandMark />
                    <span className="flex items-baseline gap-1.5">
                        <span className="text-[15px] font-semibold tracking-[-0.01em]">
                            FE Template
                        </span>
                        <span className="rounded border border-line px-1.5 py-0.5 font-mono text-[10px] leading-none text-(--text-3)">
                            v1.0
                        </span>
                    </span>
                </Link>

                {/* 窄屏下导航换到第二行并横向滚动；两侧渐隐提示还有更多项，
                    滚动条本身隐藏以保持顶栏干净 */}
                <nav className="order-3 -mx-1 flex w-full [scrollbar-width:none] items-center gap-1 overflow-x-auto [mask-image:linear-gradient(to_right,transparent,#000_12px,#000_calc(100%-12px),transparent)] px-1 sm:order-none sm:mx-0 sm:ml-2 sm:w-auto sm:[mask-image:none] sm:px-0 [&::-webkit-scrollbar]:hidden">
                    {NAV_ITEMS.map((item) => (
                        <NavLink
                            key={item.to}
                            to={item.to}
                            className={({ isActive }) =>
                                isActive
                                    ? // 选中态用实心品牌底 + 白字：对比最强，远看也能定位当前页。
                                      // 浅色下 bg-muted 与画布几乎同色，靠背景区分不够。
                                      'shrink-0 rounded-md bg-primary px-3 py-1.5 text-sm font-medium text-primary-foreground shadow-[0_2px_8px_rgb(56_96_244/0.3)]'
                                    : 'shrink-0 rounded-md px-3 py-1.5 text-sm text-(--text-2) transition-colors hover:bg-muted/60 hover:text-foreground'
                            }
                        >
                            {item.label}
                        </NavLink>
                    ))}
                </nav>

                <div className="order-2 ml-auto flex shrink-0 items-center gap-1.5 sm:order-none">
                    <ThemeToggle />
                    <span className="mx-1 h-5 w-px bg-line" aria-hidden="true" />
                    <span
                        className="flex size-8 items-center justify-center rounded-full bg-linear-to-br from-brand-lo to-brand text-xs font-semibold text-white"
                        aria-hidden="true"
                    >
                        F
                    </span>
                </div>
            </div>
        </header>
    );
}

export default function App1() {
    return (
        <div className="flex min-h-screen flex-col">
            {/* 键盘用户可跳过导航直达内容 */}
            <a
                href="#main"
                className="sr-only rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-50"
            >
                跳到主要内容
            </a>
            <AppNav />
            <main id="main" className="flex-1">
                <Suspense fallback={<LoadingState text="页面加载中…" />}>
                    <Routes>
                        <Route index element={<Navigate to={`${APP_BASE}/dashboard`} replace />} />
                        <Route path="dashboard" element={<Dashboard />} />
                        <Route path="components" element={<ComponentsShowcase />} />
                        <Route path="data-table" element={<DataTableDemo />} />
                        <Route path="form" element={<FormDemo />} />
                        <Route path="users" element={<UserList />} />
                        <Route path="settings" element={<Settings />} />
                        <Route path="empty" element={<EmptyStateDemo />} />
                        <Route path="403" element={<ForbiddenPage />} />
                        {/* 通配路由落在 `/app1/*` 内部，to 必须写绝对路径：
                            `to="users"` 会相对于当前 pathnameBase 解析，指向自身，无限重定向 */}
                        <Route
                            path="*"
                            element={<Navigate to={`${APP_BASE}/dashboard`} replace />}
                        />
                    </Routes>
                </Suspense>
            </main>
        </div>
    );
}

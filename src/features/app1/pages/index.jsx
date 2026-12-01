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
import { NavLink, Navigate, Route, Routes } from 'react-router';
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

/**
 * 渲染顶部导航。
 * @returns {JSX.Element}
 */
function AppNav() {
    return (
        <header className="border-b border-line bg-soft">
            <div className="mx-auto flex w-full max-w-(--container-content) items-center gap-6 px-4 py-3 sm:px-6 lg:px-8">
                <span className="shrink-0 text-base font-semibold">FE Template</span>
                <nav className="flex items-center gap-4 overflow-x-auto">
                    {NAV_ITEMS.map((item) => (
                        <NavLink
                            key={item.to}
                            to={item.to}
                            className={({ isActive }) =>
                                isActive
                                    ? 'shrink-0 text-sm font-medium text-brand-text'
                                    : 'shrink-0 text-sm text-(--text-2) hover:text-(--text)'
                            }
                        >
                            {item.label}
                        </NavLink>
                    ))}
                </nav>
                {/* 主题切换靠右，与导航之间用 ml-auto 拉开 */}
                <ThemeToggle className="ml-auto shrink-0" />
            </div>
        </header>
    );
}

export default function App1() {
    return (
        <div className="flex min-h-screen flex-col">
            <AppNav />
            <main className="flex-1">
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

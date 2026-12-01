/**
 * @file 查询表单组件（SearchForm）
 * @description 列表页顶部的筛选区外壳：统一栅格、响应式换行与「查询/重置」按钮位置。
 *              本组件只管布局与按钮，字段由调用方以 children 传入，
 *              这样不同业务查询条件不必为了复用而抽象成配置对象。
 */

import { cn } from 'cn';
import { Button } from '@/components/ui/general/button';

/**
 * SearchForm 组件。
 * @param {Object} props - 组件属性。
 * @param {string} [props.className] - 追加到容器的类名。
 * @param {React.ReactNode} props.children - 筛选项（通常为多个 Field / Input / Select）。
 * @param {() => void} [props.onSearch] - 查询回调。
 * @param {() => void} [props.onReset] - 重置回调；不传则不展示重置按钮。
 * @param {boolean} [props.loading=false] - 查询中；禁用按钮防重复提交。
 * @param {string} [props.searchText='查询'] - 查询按钮文案。
 * @param {string} [props.resetText='重置'] - 重置按钮文案。
 * @returns {JSX.Element}
 */
export function SearchForm({
    className,
    children,
    onSearch,
    onReset,
    loading = false,
    searchText = '查询',
    resetText = '重置',
    ...props
}) {
    return (
        <div
            data-slot="search-form"
            className={cn(
                'flex flex-wrap items-end gap-3 rounded-lg border border-line bg-card p-4',
                className
            )}
            {...props}
        >
            {children}
            <div className="ml-auto flex items-center gap-2">
                {onReset ? (
                    <Button variant="outline" onClick={onReset} disabled={loading}>
                        {resetText}
                    </Button>
                ) : null}
                <Button onClick={onSearch} disabled={loading}>
                    {searchText}
                </Button>
            </div>
        </div>
    );
}

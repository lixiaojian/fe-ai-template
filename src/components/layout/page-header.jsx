/**
 * @file 页面标题组件（PageHeader）
 * @description 页面顶部的标题区：主标题、说明文字与右侧操作区。
 *              与 PageContainer 搭配使用，负责统一页面的信息层级。
 */

import { cn } from 'cn';

/**
 * PageHeader 组件。
 * @param {Object} props - 组件属性。
 * @param {string} [props.className] - 追加到标题区的类名。
 * @param {React.ReactNode} props.title - 页面主标题。
 * @param {React.ReactNode} [props.description] - 标题下方的说明文字。
 * @param {React.ReactNode} [props.actions] - 右侧操作区（通常放按钮组）。
 * @returns {JSX.Element}
 */
export function PageHeader({ className, title, description, actions, ...props }) {
    return (
        <div
            data-slot="page-header"
            className={cn('flex flex-wrap items-start justify-between gap-4', className)}
            {...props}
        >
            <div className="min-w-0">
                <h1 className="text-[28px] leading-9 font-semibold tracking-[-0.02em] text-balance text-foreground">
                    {title}
                </h1>
                {description ? (
                    <p className="mt-1.5 max-w-2xl text-sm text-(--text-2)">{description}</p>
                ) : null}
            </div>
            {actions ? <div className="flex shrink-0 items-center gap-2">{actions}</div> : null}
        </div>
    );
}

/**
 * @file 页面容器组件（PageContainer）
 * @description 页面级布局外壳：统一最大宽度、水平内边距与纵向间距，让各页面左右边缘对齐。
 *              宽度取 design token `--container-content`（见 src/styles/globals.css），
 *              需要更窄或更宽的页面直接传 className 覆盖 max-w。
 */

import { cn } from 'cn';

/**
 * PageContainer 组件。
 * @param {Object} props - 组件属性。
 * @param {string} [props.className] - 追加到容器的类名（如覆盖 max-w）。
 * @param {boolean} [props.fluid=false] - 为 true 时不限最大宽度（适合全宽表格）。
 * @param {React.ReactNode} props.children - 页面内容。
 * @returns {JSX.Element}
 */
export function PageContainer({ className, fluid = false, children, ...props }) {
    return (
        <div
            data-slot="page-container"
            className={cn(
                'mx-auto flex w-full flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8',
                fluid ? 'max-w-none' : 'max-w-(--container-content)',
                className
            )}
            {...props}
        >
            {children}
        </div>
    );
}

/**
 * @file 结果页组件族（ResultPage）
 * @description 403 / 404 这类「整页反馈」的共用外壳：居中图标 + 标题 + 说明 + 操作。
 *              背景叠一层网格与品牌光，与登录页保持同一套空间语汇。
 */

import { cn } from 'cn';

/**
 * ResultPage 组件。
 * @param {Object} props - 组件属性。
 * @param {string} [props.className] - 追加到容器的类名。
 * @param {React.ReactNode} props.icon - 顶部图标。
 * @param {React.ReactNode} props.title - 标题。
 * @param {React.ReactNode} [props.description] - 说明文字。
 * @param {React.ReactNode} [props.actions] - 底部操作区。
 * @returns {JSX.Element}
 */
export function ResultPage({ className, icon, title, description, actions, ...props }) {
    return (
        <div
            data-slot="result-page"
            className={cn(
                'relative flex min-h-[60vh] w-full flex-col items-center justify-center gap-4 overflow-hidden px-4 text-center',
                className
            )}
            {...props}
        >
            <div
                className="pointer-events-none absolute inset-0 opacity-50"
                style={{
                    backgroundImage:
                        'linear-gradient(to right, var(--line) 1px, transparent 1px), linear-gradient(to bottom, var(--line) 1px, transparent 1px)',
                    backgroundSize: '48px 48px',
                    maskImage:
                        'radial-gradient(ellipse 55% 60% at 50% 45%, #000 10%, transparent 75%)',
                    WebkitMaskImage:
                        'radial-gradient(ellipse 55% 60% at 50% 45%, #000 10%, transparent 75%)',
                }}
                aria-hidden="true"
            />

            <div className="relative flex flex-col items-center gap-4">
                <div className="flex size-14 items-center justify-center rounded-2xl bg-brand/10 text-brand ring-1 ring-brand/20 [&_svg]:size-7">
                    {icon}
                </div>
                <div className="flex max-w-md flex-col gap-1.5">
                    <h1 className="text-2xl font-semibold tracking-[-0.02em] text-foreground">
                        {title}
                    </h1>
                    {description ? <p className="text-sm text-(--text-2)">{description}</p> : null}
                </div>
                {actions ? <div className="mt-2 flex items-center gap-2">{actions}</div> : null}
            </div>
        </div>
    );
}

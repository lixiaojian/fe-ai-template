/**
 * @file 结果页组件族（ResultPage）
 * @description 403 / 404 / 空状态这类「整页反馈」的共用外壳：居中大图标 + 标题 + 说明 + 操作。
 *              各结果页只传文案与操作，版式与间距集中在这里维护。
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
                'flex min-h-[60vh] w-full flex-col items-center justify-center gap-4 px-4 text-center',
                className
            )}
            {...props}
        >
            <div className="flex size-14 items-center justify-center rounded-full bg-muted text-(--text-2) [&_svg]:size-7">
                {icon}
            </div>
            <div className="flex max-w-md flex-col gap-1">
                <h1 className="text-xl font-semibold tracking-tight text-foreground">{title}</h1>
                {description ? <p className="text-sm text-(--text-3)">{description}</p> : null}
            </div>
            {actions ? <div className="mt-2 flex items-center gap-2">{actions}</div> : null}
        </div>
    );
}

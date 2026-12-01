/**
 * @file 错误态组件（ErrorState）
 * @description 数据加载失败时的统一展示：图标 + 说明 + 可选重试按钮。
 *              与 ErrorAlert 分工不同：ErrorAlert 是表单/弹层内的行内错误条，
 *              这里是占据整块区域的页面级错误态。
 */

import { CircleExclamationPoint } from 'lucide-react';
import { cn } from 'cn';
import { Button } from '@/components/ui/general/button';

/**
 * ErrorState 组件。
 * @param {Object} props - 组件属性。
 * @param {string} [props.className] - 追加到容器的类名。
 * @param {React.ReactNode} [props.title='加载失败'] - 主文案。
 * @param {React.ReactNode} [props.description] - 补充说明（通常传具体错误信息）。
 * @param {() => void} [props.onRetry] - 重试回调；不传则不展示重试按钮。
 * @param {string} [props.retryText='重试'] - 重试按钮文案。
 * @returns {JSX.Element}
 */
export function ErrorState({
    className,
    title = '加载失败',
    description,
    onRetry,
    retryText = '重试',
    ...props
}) {
    return (
        <div
            data-slot="error-state"
            role="alert"
            className={cn(
                'flex w-full flex-col items-center justify-center gap-3 py-12 text-center',
                className
            )}
            {...props}
        >
            <CircleExclamationPoint className="size-6 text-danger-text" aria-hidden="true" />
            <div className="flex flex-col gap-1">
                <p className="text-sm font-medium text-foreground">{title}</p>
                {description ? (
                    <p className="max-w-md text-sm text-(--text-3)">{description}</p>
                ) : null}
            </div>
            {onRetry ? (
                <Button variant="outline" size="sm" onClick={onRetry}>
                    {retryText}
                </Button>
            ) : null}
        </div>
    );
}

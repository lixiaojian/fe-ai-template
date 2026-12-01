/**
 * @file 加载态组件（LoadingState）
 * @description 数据加载中的统一占位：居中转圈 + 可选文案。
 *              只是把「加载中」的视觉与语义收口到一处，不复用 Skeleton：
 *              Skeleton 用于保留版式的骨架屏，这里的场景是没有确定版式可模仿的整块等待。
 */

import { LoaderCircle } from 'lucide-react';
import { cn } from 'cn';

/**
 * LoadingState 组件。
 * @param {Object} props - 组件属性。
 * @param {string} [props.className] - 追加到容器的类名。
 * @param {string} [props.text='加载中…'] - 展示文案。
 * @returns {JSX.Element}
 */
export function LoadingState({ className, text = '加载中…', ...props }) {
    return (
        <div
            data-slot="loading-state"
            role="status"
            aria-live="polite"
            className={cn(
                'flex w-full flex-col items-center justify-center gap-2 py-12 text-sm text-(--text-3)',
                className
            )}
            {...props}
        >
            <LoaderCircle className="size-5 animate-spin" aria-hidden="true" />
            <span>{text}</span>
        </div>
    );
}

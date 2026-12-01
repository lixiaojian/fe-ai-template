/**
 * @file 确认对话框组件（ConfirmDialog）
 * @description 二次确认封装：受控开关 + 标题/描述 + 确认/取消。
 *              复用 Dialog 与 Button，不重新实现弹层。异步确认（如提交接口）时
 *              传 onConfirm 返回 Promise，组件内部负责 loading 与关闭时机。
 */

import * as React from 'react';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/feedback/dialog';
import { Button } from '@/components/ui/general/button';

/**
 * ConfirmDialog 组件。
 * @param {Object} props - 组件属性。
 * @param {boolean} props.open - 是否打开（受控）。
 * @param {(open: boolean) => void} props.onOpenChange - 打开状态变化回调。
 * @param {React.ReactNode} props.title - 标题。
 * @param {React.ReactNode} [props.description] - 正文说明。
 * @param {() => void|Promise<void>} [props.onConfirm] - 点击确认；返回 Promise 时按钮进入 loading。
 * @param {string} [props.confirmText='确认'] - 确认按钮文案。
 * @param {string} [props.cancelText='取消'] - 取消按钮文案。
 * @param {('default'|'destructive')} [props.confirmVariant='default'] - 确认按钮样式。
 * @returns {JSX.Element}
 */
export function ConfirmDialog({
    open,
    onOpenChange,
    title,
    description,
    onConfirm,
    confirmText = '确认',
    cancelText = '取消',
    confirmVariant = 'default',
}) {
    const [pending, setPending] = React.useState(false);

    const handleConfirm = async () => {
        if (!onConfirm) {
            onOpenChange(false);
            return;
        }
        try {
            setPending(true);
            await onConfirm();
            onOpenChange(false);
        } finally {
            setPending(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>{title}</DialogTitle>
                    {description ? <DialogDescription>{description}</DialogDescription> : null}
                </DialogHeader>
                <DialogFooter>
                    <Button
                        variant="outline"
                        onClick={() => onOpenChange(false)}
                        disabled={pending}
                    >
                        {cancelText}
                    </Button>
                    <Button variant={confirmVariant} onClick={handleConfirm} disabled={pending}>
                        {pending ? '处理中…' : confirmText}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}

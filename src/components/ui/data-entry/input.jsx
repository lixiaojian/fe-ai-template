/**
 * @file 输入框组件（Input）
 * @description 基于 Base UI Input 与 shadcn/ui Base UI（base-nova）风格封装的输入框组件。
 * 统一边框、背景、placeholder、聚焦环等样式，支持 aria-invalid 错误态（边框与聚焦环变为醒目的红色），
 * 并通过 React.forwardRef 转发 ref。
 */

import * as React from 'react';
import { Input as InputPrimitive } from '@base-ui/react/input';
import { cn } from 'cn';

/**
 * Input 组件。
 * @param {Object} props - 组件属性。
 * @param {string} [props.className] - 额外的样式类名。
 * @param {string} [props.type='text'] - input 类型（如 text、password、search 等）。
 * @param {boolean} [props.aria-invalid] - 是否处于校验错误态。
 * @param {React.InputHTMLAttributes<HTMLInputElement>} props... - 其他原生 input 属性与 Base UI Input 属性。
 * @param {React.Ref<HTMLInputElement>} ref - 转发到底层 input 元素的 ref。
 * @returns {JSX.Element}
 */
const Input = React.forwardRef((props, ref) => {
    const { className, type = 'text', ...rest } = props;

    return (
        <InputPrimitive
            type={type}
            className={cn(
                // 文件按钮只留 file:font-medium。preflight 已对 ::file-selector-button 声明
                // border:0 solid / background-color:#0000 / font:inherit，故 file:border-0、
                // file:bg-transparent、file:text-sm 都是重复声明（IDE 也会报同属性冲突）。
                // font-medium 是例外：伪元素继承 input 的字重（400），这条把它提到 500。
                //
                // 高度与 Select / Button 统一为 36px(h-9)；聚焦与错误态用 ring + border 同色，
                // 不再用 ring-offset（偏移会在边框外再留一道底色，看起来像双层框）。
                'flex h-9 w-full rounded-md border border-input bg-soft px-3 py-1 text-sm transition-[color,box-shadow,border-color] outline-none file:font-medium placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/25 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/15',
                className
            )}
            ref={ref}
            {...rest}
        />
    );
});

Input.displayName = 'Input';

export { Input };

import { Toaster as Sonner } from 'sonner';
import { useTheme } from '@/hooks/use-theme.js';

/**
 * @file Toast 通知组件（sonner）
 * @description 基于 sonner 的全局通知组件：在应用根组件挂载一次，业务代码通过
 * `import { toast } from 'sonner'` 在任意位置唤起通知（如操作成功提示）。
 * 默认右上角展示，主题跟随当前明暗设置，具体展示位置与自动关闭时长在挂载处配置。
 */

/**
 * Toaster 组件，全局 Toast 通知容器。
 *
 * @param {Object} props - sonner Toaster 属性（如 position、duration、richColors）。
 * @returns {JSX.Element}
 */
function Toaster(props) {
    // sonner 自己根据 theme 选择内置配色，无法读取我们的 CSS 变量，
    // 故把实际生效主题传给它；显式传入的 theme 仍然优先。
    const { theme } = useTheme();
    return <Sonner theme={theme} richColors className="toaster group" {...props} />;
}

export { Toaster };

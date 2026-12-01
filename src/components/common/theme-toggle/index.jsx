/**
 * @file 主题切换组件（ThemeToggle）
 * @description 三态主题切换（浅色 / 深色 / 跟随系统），以图标按钮 + 下拉单选呈现。
 *              状态来自 @/hooks/use-theme，本组件只负责展示与转发选择。
 */

import { Monitor, Moon, Sun } from 'lucide-react';
import {
    Button,
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuLabel,
    DropdownMenuRadioGroup,
    DropdownMenuRadioItem,
    DropdownMenuTrigger,
} from '@/components/ui';
import { THEMES, useTheme } from '@/hooks/use-theme.js';

/** 各主题的展示文案。 */
const THEME_LABELS = {
    light: '浅色',
    dark: '深色',
    system: '跟随系统',
};

/**
 * 按当前实际生效的主题返回触发按钮上的图标。
 * @param {('light'|'dark')} theme - 实际生效的主题。
 * @returns {JSX.Element}
 */
function ThemeIcon({ theme }) {
    if (theme === 'dark') {
        return <Moon />;
    }
    return <Sun />;
}

/**
 * 主题切换下拉按钮。
 * @param {Object} [props] - 组件属性。
 * @param {string} [props.className] - 追加到触发按钮的类名。
 * @returns {JSX.Element}
 */
export default function ThemeToggle({ className }) {
    const { preference, theme, setTheme } = useTheme();

    return (
        <DropdownMenu>
            <DropdownMenuTrigger
                render={
                    <Button
                        variant="ghost"
                        size="icon-sm"
                        className={className}
                        aria-label={`切换主题（当前：${THEME_LABELS[preference]}）`}
                        data-testid="theme-toggle"
                    >
                        <ThemeIcon theme={theme} />
                    </Button>
                }
            />
            <DropdownMenuContent align="end" className="min-w-32">
                {/* Base UI 的 GroupLabel 必须位于 Group 或 RadioGroup 内，否则抛
                    "MenuGroupContext is missing"；这里用 Group 同时承载标签与单选项 */}
                <DropdownMenuGroup>
                    <DropdownMenuLabel>主题</DropdownMenuLabel>
                    <DropdownMenuRadioGroup value={preference} onValueChange={setTheme}>
                        {THEMES.map((value) => (
                            <DropdownMenuRadioItem
                                key={value}
                                value={value}
                                /* 默认 closeOnClick 为 false，这里显式关闭以便点选后立即收起 */
                                closeOnClick
                                className="gap-2"
                            >
                                {value === 'light' ? (
                                    <Sun />
                                ) : value === 'dark' ? (
                                    <Moon />
                                ) : (
                                    <Monitor />
                                )}
                                {THEME_LABELS[value]}
                            </DropdownMenuRadioItem>
                        ))}
                    </DropdownMenuRadioGroup>
                </DropdownMenuGroup>
            </DropdownMenuContent>
        </DropdownMenu>
    );
}

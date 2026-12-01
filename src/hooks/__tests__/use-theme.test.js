/**
 * @file 主题切换行为测试
 * @description 直接在 jsdom 里驱动 use-theme 模块：验证持久化、html.dark 切换与系统偏好跟随。
 */

import { describe, expect, test, beforeEach, afterEach, vi } from 'vitest';
import { act } from 'react';
import { renderHook } from '@testing-library/react';
import { useTheme } from '@/hooks/use-theme.js';

/** 重置文档与存储，让每个用例从干净状态开始。 */
beforeEach(() => {
    localStorage.clear();
    document.documentElement.classList.remove('dark');
});

afterEach(() => {
    vi.restoreAllMocks();
});

describe('useTheme', () => {
    test('默认偏好为 system，并跟随系统深色', () => {
        vi.spyOn(window, 'matchMedia').mockImplementation((query) => ({
            matches: query === '(prefers-color-scheme: dark)',
            media: query,
            onchange: null,
            addEventListener: () => {},
            removeEventListener: () => {},
            addListener: () => {},
            removeListener: () => {},
            dispatchEvent: () => false,
        }));

        const { result } = renderHook(() => useTheme());
        expect(result.current.preference).toBe('system');
        expect(result.current.theme).toBe('dark');
    });

    test('写入 dark 后偏好与实际主题都是 dark，并持久化', () => {
        const { result } = renderHook(() => useTheme());

        act(() => {
            result.current.setTheme('dark');
        });

        expect(result.current.preference).toBe('dark');
        expect(result.current.theme).toBe('dark');
        expect(localStorage.getItem('fe-template-theme')).toBe('dark');
        expect(document.documentElement.classList.contains('dark')).toBe(true);
    });

    test('切回 light 会移除 html.dark', () => {
        const { result } = renderHook(() => useTheme());

        act(() => {
            result.current.setTheme('dark');
        });
        expect(document.documentElement.classList.contains('dark')).toBe(true);

        act(() => {
            result.current.setTheme('light');
        });
        expect(result.current.theme).toBe('light');
        expect(document.documentElement.classList.contains('dark')).toBe(false);
    });
});

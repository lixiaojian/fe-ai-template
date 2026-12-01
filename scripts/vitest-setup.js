/**
 * @file Vitest 全局初始化
 * @description 注入 Testing Library 的 jest-dom 断言（toBeInTheDocument 等）、
 *              jsdom 缺失的 matchMedia 桩，并在每个用例结束后清理挂载的 DOM。
 */

import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';

// jsdom 未实现 matchMedia，use-theme 依赖它判断系统偏好。
// 默认返回「不匹配」（即浅色），需要深色的用例自行 spy 覆盖。
if (typeof window !== 'undefined' && typeof window.matchMedia !== 'function') {
    window.matchMedia = (query) => ({
        matches: false,
        media: query,
        onchange: null,
        addEventListener: () => {},
        removeEventListener: () => {},
        addListener: () => {},
        removeListener: () => {},
        dispatchEvent: () => false,
    });
}

// 显式注册而非依赖 Testing Library 的自动清理：由本文件承担清理职责，
// 后续即使关闭 vite.config.js 的 globals 也不会漏清。
afterEach(() => {
    cleanup();
});

/**
 * @file 主题状态 Hook
 * @description 管理 light / dark / system 三态主题：读写 `html.dark`、持久化到 localStorage、
 *              跟随系统偏好变化。用 useSyncExternalStore 订阅外部存储，避免额外的 Provider。
 *
 *              与 src/index.html 的首屏内联脚本共用同一个 storage key 与判定逻辑，
 *              改这里时必须同步改那段脚本，否则首屏会闪一下。
 */

import { useSyncExternalStore } from 'react';

/** localStorage 存储键。 */
const STORAGE_KEY = 'fe-template-theme';

/** 系统深色偏好的 media query。 */
const DARK_QUERY = '(prefers-color-scheme: dark)';

/** 允许的主题值。 */
export const THEMES = ['light', 'dark', 'system'];

/** 当前订阅者集合。 */
const listeners = new Set();

/** 系统是否处于深色。 */
function systemPrefersDark() {
    return typeof window !== 'undefined' && window.matchMedia(DARK_QUERY).matches;
}

/**
 * 读取持久化的主题偏好。
 *
 * 每次调用都直接读 localStorage：快照返回的是字符串，useSyncExternalStore 用 Object.is
 * 按值比较，同一偏好总是相等，不会触发无限重渲染，所以不需要额外缓存。
 * 反过来，加缓存会让另一个标签页或测试用例改了存储后读到旧值。
 * @returns {('light'|'dark'|'system')}
 */
function readPreference() {
    try {
        const stored = localStorage.getItem(STORAGE_KEY);
        return THEMES.includes(stored) ? stored : 'system';
    } catch {
        // 隐私模式或禁用存储时读取会抛错，按「未设置」处理
        return 'system';
    }
}

/**
 * 计算偏好对应的实际主题。
 * @param {('light'|'dark'|'system')} preference - 主题偏好。
 * @returns {('light'|'dark')}
 */
function resolve(preference) {
    if (preference === 'system') {
        return systemPrefersDark() ? 'dark' : 'light';
    }
    return preference;
}

/**
 * 把实际主题写到 html 元素上。颜色全部由 CSS 变量承载，
 * 这里只切换 class，不做任何色值计算。
 * @param {('light'|'dark')} theme - 实际主题。
 */
function apply(theme) {
    if (typeof document === 'undefined') {
        return;
    }
    document.documentElement.classList.toggle('dark', theme === 'dark');
    // 同步移动端浏览器地址栏配色，与页面画布保持一致
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
        meta.setAttribute('content', theme === 'dark' ? '#070b12' : '#f5f7fb');
    }
}

/** 通知所有订阅者重新读取快照。 */
function emit() {
    listeners.forEach((listener) => listener());
}

/**
 * 写入主题偏好并立即生效。
 * @param {('light'|'dark'|'system')} preference - 目标偏好。
 */
export function setTheme(preference) {
    if (!THEMES.includes(preference)) {
        return;
    }
    try {
        localStorage.setItem(STORAGE_KEY, preference);
    } catch {
        // 存储失败（隐私模式）时本次会话内仍然生效，只是无法持久化
    }
    apply(resolve(preference));
    emit();
}

/** 订阅系统深色偏好的变化；仅在偏好为 system 时才有意义，但始终保持订阅以便切换后立即响应。 */
if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
    window.matchMedia(DARK_QUERY).addEventListener('change', () => {
        if (readPreference() === 'system') {
            apply(resolve('system'));
            // 实际主题变了，但偏好没变，仍需通知订阅者刷新「当前生效主题」的展示
            emit();
        }
    });
}

/** 跨标签页同步：另一个标签页修改偏好后，本页跟着更新。 */
if (typeof window !== 'undefined') {
    window.addEventListener('storage', (event) => {
        if (event.key !== STORAGE_KEY) {
            return;
        }
        apply(resolve(readPreference()));
        emit();
    });
}

/** 订阅主题变化。 */
function subscribe(listener) {
    listeners.add(listener);
    return () => listeners.delete(listener);
}

/**
 * 主题 Hook。
 * @returns {{preference: ('light'|'dark'|'system'), theme: ('light'|'dark'), setTheme: Function}}
 *          preference 为用户选择的偏好，theme 为当前实际生效的主题。
 */
export function useTheme() {
    const preference = useSyncExternalStore(subscribe, readPreference, () => 'system');
    const theme = useSyncExternalStore(
        subscribe,
        () => resolve(readPreference()),
        () => 'light'
    );

    return { preference, theme, setTheme };
}

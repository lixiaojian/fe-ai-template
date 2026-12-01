/**
 * @file 冒烟 E2E 测试
 * @description 验证应用可启动、路由可跳转、主题可切换——模板的三条底线。
 *              运行前需先 `pnpm exec playwright install chromium` 下载浏览器。
 */

import { test, expect } from '@playwright/test';

test('首页可打开并落在 Dashboard', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveURL(/\/app1\/dashboard$/);
    await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible();
});

test('顶部导航可切换到 Data Table 并渲染数据', async ({ page }) => {
    await page.goto('/app1/dashboard');
    await page.getByRole('link', { name: 'Data Table' }).click();
    await expect(page).toHaveURL(/\/app1\/data-table$/);
    await expect(page.getByText('实例-001')).toBeVisible();
});

test('主题切换会改变 html.dark 并持久化', async ({ page }) => {
    await page.goto('/app1/dashboard');

    // 默认跟随系统；显式选深色后 html 上应出现 dark 类
    await page.getByTestId('theme-toggle').click();
    await page.getByRole('menuitemradio', { name: '深色' }).click();

    await expect(page.locator('html')).toHaveClass(/dark/);
    expect(await page.evaluate(() => localStorage.getItem('fe-template-theme'))).toBe('dark');

    // 刷新后仍保持深色（首屏脚本在样式前应用）
    await page.reload();
    await expect(page.locator('html')).toHaveClass(/dark/);

    // 切回浅色
    await page.getByTestId('theme-toggle').click();
    await page.getByRole('menuitemradio', { name: '浅色' }).click();
    await expect(page.locator('html')).not.toHaveClass(/dark/);
});

test('未知路由重定向到 Dashboard', async ({ page }) => {
    await page.goto('/app1/not-exists');
    await expect(page).toHaveURL(/\/app1\/dashboard$/);
});

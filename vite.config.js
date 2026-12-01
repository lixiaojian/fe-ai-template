import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import path from 'node:path';

export default defineConfig({
    // 保留显式声明而非依赖默认值：SPA fallback 由它开启，删掉会让刷新子路由 404。
    appType: 'spa',
    plugins: [react(), tailwindcss()],
    // Vite 8 的 configLoader: 'native' 不支持 __dirname，改用 import.meta.dirname
    root: path.resolve(import.meta.dirname, 'src'),
    // cacheDir 默认是相对 root 的 node_modules/.vite。root 指向 src/ 时，
    // Vite 与 Vitest 的缓存会落到 src/node_modules/.vite，凭空多出一个依赖目录。
    // 显式指回仓库根，与常见的单 node_modules 布局保持一致。
    cacheDir: path.resolve(import.meta.dirname, 'node_modules/.vite'),
    // Vite 的 envDir 默认等于 root（即 src/），会让仓库根的 .env 被静默忽略。
    // 这里显式指回项目根，使 .env / .env.production / .env.preproduction 按惯例生效。
    envDir: import.meta.dirname,
    build: {
        outDir: path.resolve(import.meta.dirname, 'build'),
        // outDir 在项目根之外，vite 默认不清空，历次构建的孤儿产物会持续堆积
        emptyOutDir: true,
        // Vite 8 起 rollup 由 rolldown 取代：rollupOptions → rolldownOptions，
        // 分包由 output.manualChunks 改为 output.codeSplitting.groups
        rolldownOptions: {
            input: {
                index: path.resolve(import.meta.dirname, 'src/index.html'),
            },
            output: {
                // 分包策略：图表库单独成 chunk，只在 Dashboard 被懒加载时才下载。
                // 其余第三方依赖统一进 vendor，业务代码留在入口 chunk。
                codeSplitting: {
                    groups: [
                        {
                            name: 'charts',
                            test: /node_modules[\\/](recharts|d3-|victory|@reduxjs)/,
                            priority: 20,
                        },
                        { name: 'vendor', test: /node_modules/, priority: 10 },
                    ],
                },
            },
        },
    },
    // Vite root 指向 src/，publicDir 默认相对 root（即 src/public）。
    // 这里显式指回仓库根 public/，与常见约定一致（favicon、图片等静态资源）。
    publicDir: path.resolve(import.meta.dirname, 'public'),
    resolve: {
        alias: {
            '@': path.resolve(import.meta.dirname, 'src'),
        },
    },
    // Vitest 走同一份 Vite 配置（含 @ 别名），不另建 vitest.config.js。
    // 注意 vite root 指向 src/，故 include / setupFiles 均相对 src/ 解析。
    test: {
        environment: 'jsdom',
        globals: true,
        setupFiles: ['../scripts/vitest-setup.js'],
        include: ['**/*.test.{js,jsx}'],
        css: false,
    },
    server: {
        port: 5173,
        open: false,
    },
});

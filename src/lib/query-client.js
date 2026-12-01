/**
 * @file TanStack Query 客户端
 * @description 全局唯一的 QueryClient。集中定义缓存与重试策略，业务代码只通过 hooks 取数，
 *              不在组件里 new QueryClient。
 *
 *              策略取舍：
 *              - staleTime 30s：控制台类应用的数据变动频率不高，30 秒内切页复用缓存足够；
 *              - retry 1 次：只对网络抖动做一次重试，再多会掩盖真实故障；
 *              - 4xx 不重试：客户端错误重试没有意义，还会放大后端压力；
 *              - refetchOnWindowFocus 关闭：避免切回标签页时满屏 loading 闪动。
 */

import { QueryClient } from '@tanstack/react-query';

/** 全局 QueryClient 单例。 */
export const queryClient = new QueryClient({
    defaultOptions: {
        queries: {
            staleTime: 30_000,
            retry: (failureCount, error) => {
                const status = error?.status ?? error?.response?.status;
                if (status >= 400 && status < 500) {
                    return false;
                }
                return failureCount < 1;
            },
            refetchOnWindowFocus: false,
        },
        mutations: {
            retry: 0,
        },
    },
});

/**
 * @file 全局 Provider 组合
 * @description 应用根部的 Provider 集合：TanStack Query（服务端状态）。
 *              主题不依赖 Provider（见 @/hooks/use-theme.js 用 useSyncExternalStore 订阅），
 *              故此处不包 ThemeProvider，避免多一层无实际作用的组件树。
 */

import { QueryClientProvider } from '@tanstack/react-query';
import { queryClient } from '@/lib/query-client.js';

/**
 * AppProviders 组件。
 * @param {Object} props - 组件属性。
 * @param {React.ReactNode} props.children - 应用内容。
 * @returns {JSX.Element}
 */
export function AppProviders({ children }) {
    return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
}

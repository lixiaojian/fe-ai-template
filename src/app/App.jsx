import { Routes, Route, Navigate } from 'react-router';
import { Toaster } from '@/components/ui';
import App1 from '@/features/app1/pages/index.jsx';
import App2 from '@/features/app2/pages/index.jsx';
import Login from '@/features/app1/pages/login.jsx';
import NotFoundPage from './NotFoundPage.jsx';

export default function App() {
    return (
        <>
            <Routes>
                {/* 登录页独立于 app1 布局：无导航栏，真实项目通常也如此 */}
                <Route path="/login" element={<Login />} />
                <Route path="/app1/*" element={<App1 />} />
                <Route path="/app2/*" element={<App2 />} />
                <Route path="/404" element={<NotFoundPage />} />
                <Route path="*" element={<Navigate to="/app1/" replace />} />
            </Routes>
            {/* 全局成功通知：右上角展示，2 秒后自动消失 */}
            <Toaster position="top-right" duration={2000} />
        </>
    );
}

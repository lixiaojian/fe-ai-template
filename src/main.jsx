import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router';
// 自托管可变字体：按 unicode-range 分包，浏览器只下载实际用到的子集（拉丁字符）
import '@fontsource-variable/inter/wght.css';
import '@fontsource-variable/jetbrains-mono/wght.css';
import '@/styles/globals.css';
import { AppProviders } from '@/app/providers/index.jsx';
import App from '@/app/App.jsx';

ReactDOM.createRoot(document.getElementById('root')).render(
    <React.StrictMode>
        <AppProviders>
            <BrowserRouter>
                <App />
            </BrowserRouter>
        </AppProviders>
    </React.StrictMode>
);

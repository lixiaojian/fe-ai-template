import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router';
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

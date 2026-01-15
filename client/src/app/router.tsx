import { createBrowserRouter } from 'react-router-dom';

import { TradePage } from '@/pages/TradePage';
import { LoginPage } from '@/pages/LoginPage';
import { ExchangePage } from '@/pages/ExchangePage';
import { AuthCallback } from '@/pages/AuthCallback';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <TradePage />
  },
  {
    path: '/login',
    element: <LoginPage />
  },
  {
    path: '/exchange',
    element: <ExchangePage />
  },
  {
    path: '/auth/callback',
    element: <AuthCallback />
  }
]);

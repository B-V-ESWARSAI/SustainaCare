import React from 'react';
import { BrowserRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider } from './app/providers/AuthProvider';
import { AppRouter } from './app/router/AppRouter';
import { ToastRegion } from './components/feedback/SystemStates';
import type { AuthUser } from './types/domain';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: false,
      refetchOnWindowFocus: false,
    },
  },
});

export const App: React.FC<{ initialUser?: AuthUser | null }> = ({ initialUser }) => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider initialUser={initialUser}>
      <BrowserRouter>
        <AppRouter />
        <ToastRegion />
      </BrowserRouter>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter } from 'react-router';
import { ErrorBoundary } from './components/layout/ErrorBoundary.jsx';
import { OfflineBanner } from './components/layout/OfflineBanner.jsx';
import { AuthProvider } from './context/AuthContext.jsx';
import { ToastProvider } from './context/ToastContext.jsx';
import { AppRoutes } from './routes.jsx';

const shouldRetry = (count, error) =>
  count < 2 && navigator.onLine && !(error.response?.status < 500);

const queryClient = new QueryClient({
  defaultOptions: {
    // 'always' gives an error message when offline, instead of waiting without an answer.
    queries: { retry: shouldRetry, staleTime: 15000, networkMode: 'always', refetchOnReconnect: true },
    mutations: { networkMode: 'always' },
  },
});

export function App() {
  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <ToastProvider>
          <BrowserRouter>
            <OfflineBanner />
            <AuthProvider>
              <AppRoutes />
            </AuthProvider>
          </BrowserRouter>
        </ToastProvider>
      </QueryClientProvider>
    </ErrorBoundary>
  );
}

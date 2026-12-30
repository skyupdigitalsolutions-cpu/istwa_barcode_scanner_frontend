import { Suspense } from 'react';
import { Outlet, useLocation } from 'react-router';
import { Skeleton } from '../ui/Skeleton.jsx';
import { BottomNav } from './BottomNav.jsx';
import { ErrorBoundary } from './ErrorBoundary.jsx';
import { Sidebar } from './Sidebar.jsx';

export function AppShell() {
  const { pathname } = useLocation();
  return (
    <div className="flex min-h-dvh print:block print:min-h-0">
      <Sidebar />
      <div className="min-w-0 flex-1">
        <main className="mx-auto max-w-6xl px-4 pt-5 pb-28 md:px-6 md:pb-10 print:max-w-none print:p-0">
          <ErrorBoundary key={pathname}>
            <Suspense fallback={<Skeleton />}>
              <Outlet />
            </Suspense>
          </ErrorBoundary>
        </main>
      </div>
      <BottomNav />
    </div>
  );
}

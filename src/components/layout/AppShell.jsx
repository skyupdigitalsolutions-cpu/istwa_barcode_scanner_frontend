import { Suspense } from 'react';
import { Outlet, useLocation } from 'react-router';
import { Skeleton } from '../ui/Skeleton.jsx';
import { BottomNav } from './BottomNav.jsx';
import { ErrorBoundary } from './ErrorBoundary.jsx';
import { Logo } from '../ui/Logo.jsx';
import { Sidebar } from './Sidebar.jsx';
import { AlertBell } from './AlertBell.jsx';

export function AppShell() {
  const { pathname } = useLocation();
  return (
    <div className="flex min-h-dvh print:block print:min-h-0">
      <Sidebar />
      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between px-4 pt-3 md:hidden print:hidden">
          <Logo className="h-12" />
          <AlertBell />
        </div>
        <main className="mx-auto max-w-6xl px-4 pt-2 pb-28 md:px-6 md:pt-6 md:pb-10 print:max-w-none print:p-0">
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

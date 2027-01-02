import { lazy, Suspense, useEffect } from 'react';
import { Navigate, Route, Routes } from 'react-router';
import { AppShell } from './components/layout/AppShell.jsx';
import { OwnerRoute, ProtectedRoute } from './components/layout/ProtectedRoute.jsx';
import { Skeleton } from './components/ui/Skeleton.jsx';
import { LoginPage } from './pages/LoginPage.jsx';
import { NotFoundPage } from './pages/NotFoundPage.jsx';
import { SareesPage } from './pages/SareesPage.jsx';

const loaders = [];
function page(load, name) {
  loaders.push(load);
  return lazy(() => load().then((module) => ({ default: module[name] })));
}
const SareeFormPage = page(() => import('./pages/SareeFormPage.jsx'), 'SareeFormPage');
const ImportSareesPage = page(() => import('./pages/ImportSareesPage.jsx'), 'ImportSareesPage');
const PrintLabelsPage = page(() => import('./pages/PrintLabelsPage.jsx'), 'PrintLabelsPage');
const NewInvoicePage = page(() => import('./pages/NewInvoicePage.jsx'), 'NewInvoicePage');
const InvoicesPage = page(() => import('./pages/InvoicesPage.jsx'), 'InvoicesPage');
const InvoiceDetailPage = page(() => import('./pages/InvoiceDetailPage.jsx'), 'InvoiceDetailPage');
const CustomersPage = page(() => import('./pages/CustomersPage.jsx'), 'CustomersPage');
const CustomerPage = page(() => import('./pages/CustomerPage.jsx'), 'CustomerPage');
const FollowUpsPage = page(() => import('./pages/FollowUpsPage.jsx'), 'FollowUpsPage');
const AccountPage = page(() => import('./pages/AccountPage.jsx'), 'AccountPage');
const ForgotPasswordPage = page(() => import('./pages/ForgotPasswordPage.jsx'), 'ForgotPasswordPage');
const PhoneScannerPage = page(() => import('./pages/PhoneScannerPage.jsx'), 'PhoneScannerPage');
const PurchasesPage = page(() => import('./pages/PurchasesPage.jsx'), 'PurchasesPage');
const ScanReceiptPage = page(() => import('./pages/ScanReceiptPage.jsx'), 'ScanReceiptPage');
const ImportPurchasesPage = page(() => import('./pages/ImportPurchasesPage.jsx'), 'ImportPurchasesPage');
const NotesPage = page(() => import('./pages/NotesPage.jsx'), 'NotesPage');
const ReportsPage = page(() => import('./pages/ReportsPage.jsx'), 'ReportsPage');
const TrashPage = page(() => import('./pages/TrashPage.jsx'), 'TrashPage');
const SettingsPage = page(() => import('./pages/SettingsPage.jsx'), 'SettingsPage');

// Loads the other pages quietly after the first one, so they open even if the internet drops.
function usePreloadPages() {
  useEffect(() => {
    const timer = setTimeout(() => loaders.forEach((load) => load().catch(() => {})), 200);
    return () => clearTimeout(timer);
  }, []);
}

export function AppRoutes() {
  usePreloadPages();
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/forgot-password" element={<Suspense fallback={<Skeleton />}><ForgotPasswordPage /></Suspense>} />
      <Route path="/phone" element={<Suspense fallback={<Skeleton />}><PhoneScannerPage /></Suspense>} />
      <Route element={<ProtectedRoute />}>
        <Route element={<AppShell />}>
          <Route index element={<Navigate to="/sarees" replace />} />
          <Route path="/sarees" element={<SareesPage />} />
          <Route path="/sarees/new" element={<SareeFormPage />} />
          <Route path="/sarees/import" element={<ImportSareesPage />} />
          <Route path="/sarees/:id" element={<SareeFormPage />} />
          <Route path="/labels" element={<PrintLabelsPage />} />
          <Route path="/bill" element={<NewInvoicePage />} />
          <Route path="/invoices" element={<InvoicesPage />} />
          <Route path="/invoices/:id" element={<InvoiceDetailPage />} />
          <Route path="/customers" element={<CustomersPage />} />
          <Route path="/customers/follow-ups" element={<FollowUpsPage />} />
          <Route path="/customers/:id" element={<CustomerPage />} />
          <Route path="/purchases" element={<PurchasesPage />} />
          <Route path="/purchases/scan" element={<ScanReceiptPage />} />
          <Route path="/purchases/import" element={<ImportPurchasesPage />} />
          <Route path="/notes" element={<NotesPage />} />
          <Route path="/account" element={<AccountPage />} />
          <Route element={<OwnerRoute />}>
            <Route path="/reports" element={<ReportsPage />} />
            <Route path="/trash" element={<TrashPage />} />
            <Route path="/settings" element={<SettingsPage />} />
          </Route>
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Route>
    </Routes>
  );
}

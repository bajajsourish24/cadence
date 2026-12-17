import { lazy } from 'react';
import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { ToastProvider } from '@/components/ui/Toast';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { useStore } from '@/store';
import { Layout } from './Layout';
import { useApplyTheme } from './theme';
import TodayPage from '@/pages/Today';
import OnboardingPage from '@/pages/Onboarding';
import { AuthPanel } from '@/components/auth/AuthPanel';
import { LogoMark } from '@/components/ui/Logo';
import { useCloud } from '@/store/cloud';

const CalendarPage = lazy(() => import('@/pages/Calendar'));
const InsightsPage = lazy(() => import('@/pages/Insights'));
const CategoriesPage = lazy(() => import('@/pages/Categories'));
const SettingsPage = lazy(() => import('@/pages/Settings'));
const FocusPage = lazy(() => import('@/pages/Focus'));
const ProgressPage = lazy(() => import('@/pages/Progress'));
const WelcomePage = lazy(() => import('@/pages/Welcome'));
const AccountPage = lazy(() => import('@/pages/Account'));

export function AppRoutes() {
  const onboarded = useStore((s) => s.onboarded);
  const status = useCloud((s) => s.status);
  const sync = useCloud((s) => s.sync);
  const firstSync = useCloud((s) => s.lastSyncedAt === null);
  if (status === 'recovery')
    return (
      <div className="flex min-h-screen items-center justify-center px-4 py-10">
        <AuthPanel initialMode="recovery" />
      </div>
    );
  // Don't flash onboarding while we check for a session or fetch the user's cloud data.
  if (
    !onboarded &&
    (status === 'loading' || (status === 'signed-in' && sync === 'syncing' && firstSync))
  )
    return (
      <div
        className="flex min-h-screen items-center justify-center"
        role="status"
        aria-label="Loading your data"
      >
        <div className="animate-pulse">
          <LogoMark size={44} />
        </div>
      </div>
    );
  if (!onboarded) return <OnboardingPage />;
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<TodayPage />} />
        <Route path="calendar" element={<CalendarPage />} />
        <Route path="insights" element={<InsightsPage />} />
        <Route path="categories" element={<CategoriesPage />} />
        <Route path="settings" element={<SettingsPage />} />
        <Route path="focus" element={<FocusPage />} />
        <Route path="progress" element={<ProgressPage />} />
        <Route path="welcome" element={<WelcomePage embedded />} />
        <Route path="account" element={<AccountPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}

export function App() {
  useApplyTheme();
  return (
    <ErrorBoundary>
      <MotionConfig reducedMotion="user">
        <ToastProvider>
          <HashRouter>
            <AppRoutes />
          </HashRouter>
        </ToastProvider>
      </MotionConfig>
    </ErrorBoundary>
  );
}

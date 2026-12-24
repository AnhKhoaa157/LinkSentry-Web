import { Suspense, useEffect } from 'react';
import { Route, Routes, useLocation } from 'react-router';

import { lazyPage } from '@/app/lazyPage';
import { AppLayout } from '@/components/layout/AppLayout';
import type { TranslationKey } from '@/lib/i18n/translations';
import { useLocale } from '@/lib/i18n/useLocale';
import { HomePage } from '@/pages/HomePage';
import { NotFoundPage } from '@/pages/NotFoundPage';

// Each page but the first is a file of its own, loaded when it is opened.
const AdminApp = lazyPage(async () => (await import('@/features/admin/AdminApp')).AdminApp);
const HistoryPage = lazyPage(async () => (await import('@/features/history/pages/HistoryPage')).HistoryPage);
const QuizPage = lazyPage(async () => (await import('@/features/quiz/QuizPage')).QuizPage);
const ScamsPage = lazyPage(async () => (await import('@/features/scams/ScamsPage')).ScamsPage);
const OfficialPage = lazyPage(async () => (await import('@/features/official/OfficialPage')).OfficialPage);
const TipsPage = lazyPage(async () => (await import('@/features/tips/TipsPage')).TipsPage);
const CallPage = lazyPage(async () => (await import('@/features/call/CallPage')).CallPage);
const PayPage = lazyPage(async () => (await import('@/features/pay/PayPage')).PayPage);
const PreparePage = lazyPage(async () => (await import('@/features/prepare/PreparePage')).PreparePage);
const HelpPage = lazyPage(async () => (await import('@/pages/HelpPage')).HelpPage);
const LicensePage = lazyPage(async () => (await import('@/pages/LicensePage')).LicensePage);
const MethodologyPage = lazyPage(async () => (await import('@/pages/MethodologyPage')).MethodologyPage);
const ScanPage = lazyPage(async () => (await import('@/pages/ScanPage')).ScanPage);

/** The page heading that names the browser tab, by the first part of the path. */
const PAGE_TITLES: Readonly<Record<string, TranslationKey>> = {
  admin: 'admin.dashboard.title',
  call: 'call.title',
  help: 'help.title',
  history: 'history.title',
  license: 'license.pageTitle',
  methodology: 'methodology.title',
  official: 'official.title',
  pay: 'pay.title',
  prepare: 'prepare.title',
  quiz: 'quiz.title',
  scams: 'scams.title',
  scans: 'scanPage.title',
  tips: 'tips.title',
};

/**
 * Route table. `admin/*` is a sibling of the shared public shell, not a child of it: the admin
 * console has its own auth provider and its own login page, so it must never render inside
 * `AppLayout`'s public header/footer or under the public shell's device-license `LicenseProvider`.
 */
export function AppRoutes() {
  const { pathname } = useLocation();
  const { t } = useLocale();
  const page = PAGE_TITLES[pathname.split('/')[1] ?? ''];
  const title = page === undefined ? t('app.title') : `${t(page)} · LinkSentry`;

  useEffect(() => {
    document.title = title;
  }, [title]);

  return (
    <Routes>
      <Route
        path="admin/*"
        element={
          <Suspense>
            <AdminApp />
          </Suspense>
        }
      />
      <Route element={<AppLayout />}>
        <Route index element={<HomePage />} />
        <Route path="history" element={<HistoryPage />} />
        <Route path="methodology" element={<MethodologyPage />} />
        <Route path="help" element={<HelpPage />} />
        <Route path="call" element={<CallPage />} />
        <Route path="pay" element={<PayPage />} />
        <Route path="prepare" element={<PreparePage />} />
        <Route path="official" element={<OfficialPage />} />
        <Route path="scams" element={<ScamsPage />} />
        <Route path="tips" element={<TipsPage />} />
        <Route path="quiz" element={<QuizPage />} />
        <Route path="license" element={<LicensePage />} />
        <Route path="scans/:scanId" element={<ScanPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}

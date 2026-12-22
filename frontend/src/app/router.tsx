import { useEffect } from 'react';
import { Route, Routes, useLocation } from 'react-router';

import { AppLayout } from '@/components/layout/AppLayout';
import { AdminApp } from '@/features/admin/AdminApp';
import { HistoryPage } from '@/features/history/pages/HistoryPage';
import { QuizPage } from '@/features/quiz/QuizPage';
import type { TranslationKey } from '@/lib/i18n/translations';
import { useLocale } from '@/lib/i18n/useLocale';
import { HelpPage } from '@/pages/HelpPage';
import { HomePage } from '@/pages/HomePage';
import { LicensePage } from '@/pages/LicensePage';
import { MethodologyPage } from '@/pages/MethodologyPage';
import { NotFoundPage } from '@/pages/NotFoundPage';
import { ScanPage } from '@/pages/ScanPage';

/** The page heading that names the browser tab, by the first part of the path. */
const PAGE_TITLES: Readonly<Record<string, TranslationKey>> = {
  admin: 'admin.dashboard.title',
  help: 'help.title',
  history: 'history.title',
  license: 'license.pageTitle',
  methodology: 'methodology.title',
  quiz: 'quiz.title',
  scans: 'scanPage.title',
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
      <Route path="admin/*" element={<AdminApp />} />
      <Route element={<AppLayout />}>
        <Route index element={<HomePage />} />
        <Route path="history" element={<HistoryPage />} />
        <Route path="methodology" element={<MethodologyPage />} />
        <Route path="help" element={<HelpPage />} />
        <Route path="quiz" element={<QuizPage />} />
        <Route path="license" element={<LicensePage />} />
        <Route path="scans/:scanId" element={<ScanPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}

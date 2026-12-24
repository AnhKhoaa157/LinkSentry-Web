import { Suspense, useLayoutEffect, useState } from 'react';
import { Outlet, useLocation, useNavigationType } from 'react-router';

import { SiteFooter } from '@/components/layout/SiteFooter';
import { SiteHeader } from '@/components/layout/SiteHeader';
import { ChatProvider } from '@/features/chat/ChatProvider';
import { LicenseProvider } from '@/features/license/context/LicenseProvider';
import { createScanMemory, ScanMemoryContext } from '@/features/scanner/scanMemory';
import { useLocale } from '@/lib/i18n/useLocale';

/**
 * Shared shell: skip link, header, routed content, footer.
 *
 * Owns `LicenseProvider` so the public shell's device installation exists for every route it
 * renders (including the header's status badge), without reaching `/admin`'s separate console.
 */
export function AppLayout() {
  const { t } = useLocale();
  const { pathname, hash } = useLocation();
  const navigationType = useNavigationType();
  const [scanMemory] = useState(createScanMemory);

  // A link opens the next page at its top; the browser itself restores the place on Back. A link to
  // a part of a page is left to that page. Before the browser paints, or the page would jump.
  useLayoutEffect(() => {
    if (navigationType !== 'POP' && hash === '') {
      window.scrollTo(0, 0);
    }
  }, [pathname, hash, navigationType]);

  return (
    <LicenseProvider clientLabel="web">
      <ChatProvider>
        <div className="flex min-h-dvh flex-col print:block print:min-h-0">
          {/* First tab stop, so keyboard users can bypass the navigation. */}
          <a
            href="#main-content"
            className="sr-only-focusable bg-accent text-surface-panel absolute top-4 left-4 z-20 rounded-md px-4 py-2 text-sm font-bold shadow-lg"
          >
            {t('app.skipToContent')}
          </a>

          <SiteHeader />

          <main id="main-content" className="page-main flex-1">
            {/* Holds the place of a page that is loading, or the footer would jump. */}
            <Suspense fallback={<div className="min-h-dvh" />}>
              <ScanMemoryContext value={scanMemory}>
                <Outlet />
              </ScanMemoryContext>
            </Suspense>
          </main>

          <SiteFooter />
        </div>
      </ChatProvider>
    </LicenseProvider>
  );
}

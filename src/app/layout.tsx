import type { Metadata } from 'next';
import { Inter_Tight } from 'next/font/google';
import { Suspense } from 'react';
import { Toaster } from 'sonner';
import { MockProvider } from '@/providers/mock-provider';
import { StoreProvider } from '@/providers/store-provider';
import { InputRules } from '@/shared/components/layout/input-rules';
import { RouteProgressBar } from '@/shared/components/layout/route-progress-bar';
import { APP_NAME } from '@/shared/constants/text.constants';
import type { ChildrenProps } from '@/shared/types/common.types';
import './globals.css';

/** How long a toast stays; the line at its bottom runs for the same time. */
const TOAST_MS = 4000;
/** Toasts must not cover the bell and the profile. */
const BELOW_HEADER = 'calc(var(--spacing-header) + 8px)';

/** The font of the whole app; to change it, load another one here under the same variable. */
const appFont = Inter_Tight({ subsets: ['latin'], variable: '--font-app' });

export const metadata: Metadata = { title: APP_NAME };

export default function RootLayout({ children }: ChildrenProps) {
  return (
    <html lang="en" className={appFont.variable}>
      <body>
        {/* Reads the URL, so it waits for it while a page is built ahead of time */}
        <Suspense fallback={null}>
          <RouteProgressBar />
        </Suspense>
        <InputRules />
        <StoreProvider>
          <MockProvider>{children}</MockProvider>
        </StoreProvider>
        <Toaster
          position="top-right"
          duration={TOAST_MS}
          offset={{ top: BELOW_HEADER }}
          mobileOffset={{ top: BELOW_HEADER }}
          toastOptions={{
            className: 'app-toast',
            style: { fontFamily: 'inherit', animationDuration: `${TOAST_MS}ms` },
          }}
        />
      </body>
    </html>
  );
}

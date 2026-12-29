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
          toastOptions={{
            style: { fontFamily: 'inherit' },
            classNames: {
              success: '[&_[data-icon]]:text-success',
              error: '[&_[data-icon]]:text-danger',
            },
          }}
        />
      </body>
    </html>
  );
}

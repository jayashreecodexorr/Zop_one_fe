import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import { Suspense } from 'react';
import { Toaster } from 'sonner';
import { MockProvider } from '@/providers/mock-provider';
import { StoreProvider } from '@/providers/store-provider';
import { RouteProgressBar } from '@/shared/components/layout/route-progress-bar';
import { APP_NAME } from '@/shared/constants/text.constants';
import type { ChildrenProps } from '@/shared/types/common.types';
import './globals.css';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });

export const metadata: Metadata = { title: APP_NAME };

export default function RootLayout({ children }: ChildrenProps) {
  return (
    <html lang="en" className={inter.variable}>
      <body>
        {/* Reads the URL, so it waits for it while a page is built ahead of time */}
        <Suspense fallback={null}>
          <RouteProgressBar />
        </Suspense>
        <StoreProvider>
          <MockProvider>{children}</MockProvider>
        </StoreProvider>
        <Toaster position="bottom-right" richColors />
      </body>
    </html>
  );
}

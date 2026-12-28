'use client';

import { useEffect, useState } from 'react';
import { ENV } from '@/shared/constants/env.constants';
import type { ChildrenProps } from '@/shared/types/common.types';

/** Starts the mock API before the page renders, so no request is sent too early. */
export function MockProvider({ children }: ChildrenProps) {
  const [isReady, setIsReady] = useState(!ENV.USE_MOCK);

  useEffect(() => {
    // msw/browser does not exist on the server; this check removes the import from the server build
    if (ENV.USE_MOCK && typeof window !== 'undefined') {
      void import('@/mocks/browser')
        .then(({ startMockApi }) => startMockApi())
        .then(() => setIsReady(true));
    }
  }, []);

  return isReady ? children : null;
}

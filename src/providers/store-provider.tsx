'use client';

import { useState } from 'react';
import { Provider } from 'react-redux';
import type { ChildrenProps } from '@/shared/types/common.types';
import { makeStore } from '@/store/store';

export function StoreProvider({ children }: ChildrenProps) {
  const [store] = useState(makeStore);
  return <Provider store={store}>{children}</Provider>;
}

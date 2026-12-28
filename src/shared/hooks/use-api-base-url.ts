import { useSyncExternalStore } from 'react';
import { ENV } from '../constants/env.constants';
import { apiBaseUrl } from '../utils/api-base-url';

const subscribe = () => () => undefined;

/** `apiBaseUrl()` for what is shown on first render: the server's value first, so hydration matches. */
export function useApiBaseUrl(): string {
  return useSyncExternalStore(subscribe, apiBaseUrl, () => ENV.API_URL);
}

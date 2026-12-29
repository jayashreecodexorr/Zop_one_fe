/** The only place that reads process.env. */
export const ENV = {
  API_URL: process.env.NEXT_PUBLIC_API_URL ?? '/api/v1',
  USE_MOCK: process.env.NEXT_PUBLIC_USE_MOCK === 'true',
  /** The static demo: mock data everywhere, also for the login, because BACKEND_URL is not set. */
  IS_STATIC:
    process.env.NEXT_PUBLIC_USE_MOCK === 'true' && process.env.NEXT_PUBLIC_HAS_BACKEND !== 'true',
} as const;

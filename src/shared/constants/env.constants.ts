/** The only place that reads process.env. */
export const ENV = {
  API_URL: process.env.NEXT_PUBLIC_API_URL ?? '/api/v1',
  USE_MOCK: process.env.NEXT_PUBLIC_USE_MOCK === 'true',
} as const;

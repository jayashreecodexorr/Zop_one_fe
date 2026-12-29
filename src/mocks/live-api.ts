/**
 * Parts of the API that the real backend answers; every other call is still answered by the mock.
 * When a module is connected, add its path here and delete its handlers and data.
 */
const LIVE_PATHS = ['/auth/', '/admin/tenants', '/admin/users', '/admin/view-sessions', '/cities'];

export const isLivePath = (path: string): boolean =>
  LIVE_PATHS.some((live) => path.startsWith(live));

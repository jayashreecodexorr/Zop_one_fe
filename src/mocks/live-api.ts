/**
 * Parts of the API that the real backend answers; every other call is still answered by the mock.
 * When a module is connected, add its path here and delete its handlers and data.
 */
const LIVE_PATHS = [
  '/auth/',
  '/admin/tenants',
  '/admin/users',
  '/admin/view-sessions',
  '/cities',
  '/imports',
  '/lenders',
];

/** Ids of the backend; the demo records of the mock (lead-1, veh-001) have other ids. */
const REAL_ID = '[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}';

/**
 * Leads (with their vehicles, appraisals and credit application), inventory and the tasks of a real lead: the lists and every real record are live. A demo record is still answered by
 * the mock, because the screens that are not connected yet link to it.
 */
const LIVE_RECORDS = new RegExp(
  `^/(?:leads(?:/stats|/statuses|/${REAL_ID}(?:/notes(?:/${REAL_ID})?|/inquiries|/activity|/vehicle-interests|/appraisals|/credit-application(?:/.+)?)?)?|(?:vehicle-interests|appraisals)/${REAL_ID}(?:/.+)?|inventory(?:/summary|/${REAL_ID})?|tasks/${REAL_ID}/complete)$`,
  'i',
);

/** Parts of a real lead that the mock knows nothing about: they are not connected yet. */
const NOT_CONNECTED = new RegExp(`^/(?:leads|conversations)/${REAL_ID}(?:/|$)`, 'i');

const REAL_ID_ONLY = new RegExp(`^${REAL_ID}$`, 'i');

const REAL_MESSAGES = new RegExp(`^/conversations/${REAL_ID}/messages$`, 'i');

export const isLivePath = (path: string): boolean =>
  LIVE_PATHS.some((live) => path.startsWith(live)) || LIVE_RECORDS.test(path);

export const isNotConnected = (path: string): boolean =>
  !isLivePath(path) && NOT_CONNECTED.test(path);

/** The messages of a real lead: none yet, so its Conversation tab opens empty and not with an error. */
export const isRealMessages = (path: string): boolean => REAL_MESSAGES.test(path);

export const isRealId = (id: unknown): boolean => typeof id === 'string' && REAL_ID_ONLY.test(id);

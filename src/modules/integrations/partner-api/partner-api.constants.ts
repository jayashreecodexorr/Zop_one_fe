import type { LabelledTone, SelectOption } from '@/shared/types/common.types';
import type { TableHeader } from '@/shared/components/ui/ui.types';
import type {
  CreateKeyValues,
  HttpMethod,
  KeyScope,
  KeyStatus,
  PartnerTab,
  RequestOutcome,
  ScopeInfo,
} from './partner-api.types';

export const PARTNER_TABS: readonly SelectOption<PartnerTab>[] = [
  { value: 'keys', label: 'API keys' },
  { value: 'apis', label: 'API list' },
  { value: 'activity', label: 'Activity log' },
];

export const KEY_SCOPES: Readonly<Record<KeyScope, ScopeInfo>> = {
  leads: { label: 'Leads', hint: 'Send leads (JSON and ADF)' },
  customers: { label: 'Customers', hint: 'Add and update customers' },
  inventory: { label: 'Inventory', hint: 'Add, update and mark vehicles sold' },
  deals: { label: 'Deals', hint: 'Send deal updates' },
};

export const SCOPE_ORDER: readonly KeyScope[] = ['leads', 'customers', 'inventory', 'deals'];

/** Days a new key works; "never" sends null. */
export const EXPIRY_OPTIONS: readonly SelectOption<string>[] = [
  { value: 'never', label: 'Never' },
  { value: '90', label: '90 days' },
  { value: '365', label: '1 year' },
];

export const EMPTY_KEY: CreateKeyValues = {
  name: '',
  expiry: 'never',
};

export const KEY_STATUSES: Readonly<Record<KeyStatus, LabelledTone>> = {
  active: { label: 'Active', tone: 'success' },
  revoked: { label: 'Revoked', tone: 'danger' },
  expired: { label: 'Expired', tone: 'neutral' },
};

export const METHOD_CLASSES: Readonly<Record<HttpMethod, string>> = {
  GET: 'bg-info-soft text-info',
  POST: 'bg-success-soft text-success',
  PUT: 'bg-warning-soft text-warning',
};

export const OUTCOME_OPTIONS: readonly SelectOption<RequestOutcome>[] = [
  { value: 'success', label: 'Success' },
  { value: 'failed', label: 'Failed' },
];

/** A rotated key keeps working this long, so ZOP can change to the new one. */
const ROTATE_GRACE_HOURS = 24;

export const KEY_HEADERS: readonly TableHeader<string>[] = [
  { label: 'Name and key' },
  { label: 'Permissions' },
  { label: 'Last used' },
  { label: 'Expires' },
  { label: 'Status' },
  { label: 'Actions', className: 'text-right pr-3' },
];

/** The headers of a request log; the second column is the endpoint or the website. */
export const requestHeadersOf = (target: string): readonly TableHeader<string>[] => [
  { label: 'Time' },
  { label: target },
  { label: 'Status' },
  { label: 'Result' },
  { label: 'Key' },
  { label: 'Duration', className: 'text-right pr-3' },
];

export const PARTNER_TEXT = {
  NAME: 'ZOP DMS',
  SUBTITLE: 'Partner API · ZOP sends leads, vehicles and deal updates to the CRM with an API key',
  CONNECTED: 'Connected',
  NO_KEY: 'No live key',
  OFF: 'Off',
  TOGGLE: 'Integration on',
  OFF_BANNER: 'The integration is off: every request of ZOP DMS gets 403 until you turn it on.',
  TURN_OFF_TITLE: 'Turn off ZOP DMS',
  TURN_OFF_TEXT:
    'Every key stops working: ZOP DMS gets 403 for each request until you turn it on again. The keys and the data in the CRM stay.',
  TURN_OFF: 'Turn off',
  TURNED_ON: 'ZOP DMS turned on.',
  TURNED_OFF: 'ZOP DMS turned off.',
  TABS: 'ZOP DMS sections',
  REQUESTS_TODAY: 'Requests today',
  SUCCESS_RATE: 'Success rate (24 h)',
  FAILED: 'Failed (24 h)',
  LAST_REQUEST: 'Last request',
  NO_REQUEST: 'None yet',
  SECONDS_AGO: 'sec ago',
  NEW_KEY: 'New key created:',
  NEW_KEY_HINT:
    'Copy it now and share it with the ZOP team. For security it will not be shown again.',
  NEW_KEY_LABEL: 'New API key',
  COPY: 'Copy',
  COPY_KEY: 'Copy key',
  COPIED: 'Copied',
  DONE: 'Done',
  KEYS: 'API keys',
  KEYS_HINT: 'Send the key in every request:',
  AUTH_HEADER: 'Authorization: Bearer <key>',
  CREATE: 'Create API key',
  NO_KEYS: 'No API keys yet. Create one to connect ZOP DMS.',
  CREATED_ON: 'created',
  NEVER: 'Never',
  NEVER_USED: 'Never used',
  ROTATE: 'Rotate',
  REVOKE: 'Revoke',
  ROTATE_TITLE: 'Rotate API key',
  ROTATE_TEXT: `A new key is made with the same settings. The current key keeps working for ${ROTATE_GRACE_HOURS} hours, so the ZOP team has time to change to the new one.`,
  REVOKE_TITLE: 'Revoke API key',
  REVOKE_TEXT: 'The key stops working at once. ZOP DMS gets 401 for every request with it.',
  REVOKED: 'API key revoked.',
  ROTATED: 'New key made; the old one works for 24 hours.',
  CREATED: 'API key created.',
  NAME_LABEL: 'Name',
  NAME_HINT: 'Who will use this key, so you can find it later.',
  NAME_PLACEHOLDER: 'ZOP DMS production',
  PERMISSIONS: 'Permissions',
  PERMISSIONS_ERROR: 'Choose at least one permission',
  EXPIRES: 'Expires',
  CREATE_NOTE:
    'The key is shown once after you create it. Only people who can manage integrations can create or revoke keys.',
  CREATE_KEY: 'Create key',
  SEARCH: 'Search path, result or key',
  STATUS: 'Status',
  ENDPOINT: 'Endpoint',
  KEY: 'Key',
  FROM: 'From',
  TO: 'To',
  REQUESTS: 'requests',
  NO_MATCH: 'No requests match these filters.',
  DUPLICATE: 'duplicate',
  REQUEST_DETAIL: 'Request',
  HEADERS: 'Request headers',
  REQUEST_BODY: 'Request body',
  RESPONSE_BODY: 'Response body',
  NO_BODY: 'No body (GET request)',
  COPY_CURL: 'Copy as cURL',
  API_LIST: 'APIs for ZOP DMS',
  API_LIST_HINT: 'What ZOP sends to the CRM. Each takes any JSON; open one to see its answers.',
  ANSWERS: 'Answers',
  RESPONSE: 'Response',
  CURL: 'cURL',
  MS: 'ms',
} as const;

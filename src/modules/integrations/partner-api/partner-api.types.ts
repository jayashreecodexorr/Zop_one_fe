import type { ComponentType, ReactNode } from 'react';
import type { Tone } from '@/shared/types/common.types';
import type { PaginatedList } from '@/shared/types/pagination.types';
import type { UserSummary } from '@/shared/types/user.types';

/** Tabs inside DMS and partners: the keys, the list of partner APIs and the request log. */
export type PartnerTab = 'keys' | 'apis' | 'activity';

export type KeyScope = 'leads' | 'customers' | 'inventory' | 'deals';

export interface ScopeInfo {
  label: string;
  hint: string;
}

/** Set by the backend from the revoke and the expiry date. */
export type KeyStatus = 'active' | 'revoked' | 'expired';

export type HttpMethod = 'GET' | 'POST' | 'PUT';

/** A key of the partner API; the full key is never sent again after it was made. */
export interface ApiKey {
  id: string;
  /** Who uses the key, for example "ZOP DMS production". */
  name: string;
  /** The start of the key, for example pk_ab12cd34e5f. */
  prefix: string;
  /** The last 4 characters, to tell keys apart in the request log. */
  last_four: string;
  scopes: KeyScope[];
  created_at: string;
  created_by: UserSummary;
  /** Null until the first request with the key. */
  last_used_at: string | null;
  /** Null when it never expires. A rotated key gets now + 24 hours. */
  expires_at: string | null;
  status: KeyStatus;
}

/** Body of POST /integrations/generate-key. */
export interface CreateApiKeyDto {
  name: string;
  /** At least one. */
  scopes: KeyScope[];
  /** 90 or 365; null never expires. */
  expires_in_days: number | null;
}

/** Answer of create and rotate: the only time the full key is sent. */
export interface CreatedApiKey extends ApiKey {
  key: string;
}

/** GET /integrations/partner-api; while off, every request with any key gets 403. */
export interface PartnerApiDetail {
  is_enabled: boolean;
}

export interface PartnerApiDto {
  is_enabled: boolean;
}

/** GET /integrations/partner-api/stats. */
export interface PartnerStats {
  requests_today: number;
  /** Percent of the last 24 hours, for example 99.2. */
  success_rate: number;
  failed_count: number;
  last_request_at: string | null;
}

export type RequestOutcome = 'success' | 'failed';

/** One request of ZOP DMS to the partner API. */
export interface ApiRequestLog {
  id: string;
  at: string;
  method: HttpMethod;
  path: string;
  status_code: number;
  /** A 200 for something that was already sent, such as the same lead twice. */
  is_duplicate: boolean;
  /** What happened, for example "Lead created: Jordan Lee" or the error. */
  result: string;
  key_last_four: string;
  duration_ms: number;
}

/** GET /integrations/partner-api/requests/:id; the key in the headers is masked. */
export interface ApiRequestDetail extends ApiRequestLog {
  headers: Record<string, string>;
  /** Null for a GET. */
  request_body: string | null;
  response_body: string;
}

export interface RequestLogArgs {
  page: number;
  limit: number;
  status?: RequestOutcome | undefined;
  path?: string | undefined;
  key_id?: string | undefined;
  /** YYYY-MM-DD, both days included. */
  from?: string | undefined;
  to?: string | undefined;
  search?: string | undefined;
}

export type RequestLogList = PaginatedList<ApiRequestLog>;

export interface DocStatus {
  code: string;
  label: string;
  tone: Tone;
}

/** One endpoint of the docs; all the text lives in partner-api-docs.constants.ts. */
export interface PartnerEndpointDoc {
  method: HttpMethod;
  path: string;
  /** One line for the Overview list. */
  summary: string;
  description: string;
  statuses: readonly DocStatus[];
  response: string;
}

interface CodeVariant {
  label: string;
  code: string;
}

export interface CreateKeyValues {
  name: string;
  expiry: string;
}

export interface IntegrationHeaderProps {
  isEnabled: boolean;
  isConnected: boolean;
}

export interface NewKeyBannerProps {
  created: CreatedApiKey;
  onDone: () => void;
}

export interface ApiKeysTableProps {
  onCreated: (created: CreatedApiKey) => void;
}

export interface CreateKeyModalProps {
  onCreated: (created: CreatedApiKey) => void;
  onClose: () => void;
}

export interface KeyRowProps {
  apiKey: ApiKey;
  canManage: boolean;
  onAction: (action: KeyAction) => void;
}

export interface KeyAction {
  kind: 'rotate' | 'revoke';
  apiKey: ApiKey;
}

/** The second column: the endpoint for the partner API, the website for website forms. */
interface RequestTarget<T extends ApiRequestLog> {
  label: string;
  render: (row: T) => ReactNode;
}

/** A drawer that loads one request by its id. */
export interface RequestIdProps {
  id: string;
  onClose: () => void;
}

export interface RequestsTableProps<T extends ApiRequestLog> {
  rows: readonly T[];
  target: RequestTarget<T>;
  Drawer: ComponentType<RequestIdProps>;
}

export interface RequestDrawerProps extends Pick<RequestIdProps, 'onClose'> {
  /** Undefined while it loads. */
  request: ApiRequestDetail | undefined;
}

export interface DateRangeProps {
  from: string;
  to: string;
  onChange: (range: Partial<Pick<DateRangeProps, 'from' | 'to'>>) => void;
}

export interface EndpointAccordionProps {
  endpoint: PartnerEndpointDoc;
  isOpen: boolean;
  onToggle: () => void;
}

export interface CodeBlockProps {
  title: string;
  variants: readonly CodeVariant[];
}

export interface CopyButtonProps {
  text: string;
  /** What is copied, read by screen readers. */
  label: string;
  /** Shown on the button; "Copy" by default. */
  children?: ReactNode;
}

export interface MethodBadgeProps {
  method: HttpMethod;
}

export interface StatusBadgeProps {
  request: ApiRequestLog;
}

export interface ActivityFilters {
  status: RequestOutcome | undefined;
  path: string | undefined;
  key_id: string | undefined;
  from: string;
  to: string;
}

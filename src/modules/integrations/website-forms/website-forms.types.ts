import type { PageArgs, PaginatedList } from '@/shared/types/pagination.types';
import type {
  ApiRequestDetail,
  ApiRequestLog,
  RequestOutcome,
} from '../partner-api/partner-api.types';

/** waiting: no lead yet; receiving: at least one lead came; revoked: its key no longer works. */
export type SiteStatus = 'waiting' | 'receiving' | 'revoked';

/** One website of the dealership, with its own key; a dealership can have any number. */
export interface WebsiteSite {
  id: string;
  /** For example "Cardora main site". */
  name: string;
  /** Without https://, for example cardora.example. */
  domain: string;
  /** The start of the key, for example wf_ab12cd34e5f. */
  prefix: string;
  last_four: string;
  leads_count: number;
  last_lead_at: string | null;
  created_at: string;
  status: SiteStatus;
}

/** Body of POST /integrations/website-forms/sites. */
export interface CreateSiteDto {
  name: string;
  domain: string;
}

/** Answer of POST /integrations/website-forms/sites: the only time the key is sent. */
export interface CreatedSite extends WebsiteSite {
  key: string;
  /** For form tools without code: the same key in the link. */
  webhook_url: string;
}

/** Answer of POST /integrations/website-forms/sites/:id/test. */
export interface TestLeadResult {
  lead_id: string;
}

export interface SiteListArgs extends PageArgs {
  /** Matches the name and the domain. */
  search?: string;
}

export type SiteList = PaginatedList<WebsiteSite>;

export interface WebsitesTableProps {
  onCreated: (site: CreatedSite) => void;
  /** Opens the Activity log with only this website. */
  onViewLog: (site: WebsiteSite) => void;
}

export interface SiteRowProps {
  site: WebsiteSite;
  onRevoke: (site: WebsiteSite) => void;
  onViewLog: (site: WebsiteSite) => void;
}

export interface NewSiteBannerProps {
  site: CreatedSite;
  onDone: () => void;
}

export interface AddSiteDialogProps extends Pick<WebsitesTableProps, 'onCreated'> {
  onClose: () => void;
}

/** Tabs of the Website forms page. */
export type WebsiteFormsTab = 'sites' | 'activity';

/** One form a website sent to POST /forms/leads. */
export interface FormRequestLog extends ApiRequestLog {
  site_id: string;
  site_domain: string;
}

/** GET /integrations/website-forms/requests/:id; the key is masked. */
export interface FormRequestDetail
  extends ApiRequestDetail, Pick<FormRequestLog, 'site_id' | 'site_domain'> {}

export interface FormRequestArgs extends PageArgs {
  site_id?: string | undefined;
  status?: RequestOutcome | undefined;
  /** YYYY-MM-DD, both days included. */
  from?: string | undefined;
  to?: string | undefined;
  /** Matches the result, the website and the name, phone or email in the body. */
  search?: string | undefined;
}

export type FormRequestList = PaginatedList<FormRequestLog>;

export interface FormsActivityLogProps {
  /** Only this website, from its View log; undefined shows every website. */
  site: WebsiteSite | undefined;
  onClearSite: () => void;
}

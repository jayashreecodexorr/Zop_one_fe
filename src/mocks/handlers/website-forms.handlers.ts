import { http } from 'msw';
import type {
  CreatedSite,
  CreateSiteDto,
  FormRequestDetail,
  FormRequestLog,
  WebsiteSite,
} from '@/modules/integrations';
import { localDateTime } from '@/shared/utils/format-date';
import { INTEGRATIONS } from '../data/integrations.data';
import { FORM_REQUESTS, WEBSITE_SITES } from '../data/website-forms.data';
import { apiUrl, created, failure, notFound, paginate, success } from '../mock-utils';
import type { IdParams } from '../mocks.types';

const ROOT = '/integrations/website-forms';
const BASE = `${ROOT}/sites`;
const HTTP_BAD_REQUEST = 400;
const SAMPLE = {
  name: 'Test Lead',
  phone: '+1 (416) 555-0100',
  message: 'Test from Website forms',
};
const NAME_MAX = 80;
const PREFIX_LENGTH = 14;
const LAST_FOUR = 4;
const DOMAIN = /^[a-z0-9-]+(\.[a-z0-9-]+)+$/;

const isActive = ({ status }: WebsiteSite): boolean => status !== 'revoked';

/** Website forms is connected while one website still has a working key; the first one turns it on. */
const syncIntegration = () => {
  const integration = INTEGRATIONS.find(({ key }) => key === 'website_forms');
  if (!integration) return;
  const active = WEBSITE_SITES.filter(isActive).length;
  if (active === 0) {
    Object.assign(integration, { status: 'not_connected', is_enabled: false, account: null });
    return;
  }
  const isNew = integration.status !== 'connected';
  Object.assign(integration, {
    status: 'connected',
    account: `${active} website${active === 1 ? '' : 's'}`,
    is_enabled: isNew || integration.is_enabled,
  });
};

const findSite = (id: string) => WEBSITE_SITES.find((site) => site.id === id);

const dayOf = (iso: string): string => localDateTime(new Date(iso)).slice(0, 10);

/** The list sends no headers or bodies; the detail does. */
const toLog = (row: FormRequestDetail): FormRequestLog => ({
  id: row.id,
  at: row.at,
  method: row.method,
  path: row.path,
  status_code: row.status_code,
  is_duplicate: row.is_duplicate,
  result: row.result,
  key_last_four: row.key_last_four,
  duration_ms: row.duration_ms,
  site_id: row.site_id,
  site_domain: row.site_domain,
});

/** What the backend logs for every form: the body as it came, the key masked. */
const logTest = (site: WebsiteSite, leadId: string) => {
  FORM_REQUESTS.unshift({
    id: `form_req_${FORM_REQUESTS.length + 1}`,
    at: new Date().toISOString(),
    method: 'POST',
    path: '/forms/leads',
    status_code: 200,
    is_duplicate: false,
    result: `Lead created: ${SAMPLE.name}`,
    key_last_four: site.last_four,
    duration_ms: 60,
    site_id: site.id,
    site_domain: site.domain,
    headers: {
      Authorization: `Bearer ${site.prefix}…${site.last_four}`,
      'Content-Type': 'application/json',
    },
    request_body: JSON.stringify(SAMPLE, null, 2),
    response_body: JSON.stringify(
      { success: true, data: { lead_id: leadId, is_duplicate: false } },
      null,
      2,
    ),
  });
};

export const websiteFormsHandlers = [
  // Working keys first, newest first
  http.get<never>(apiUrl(BASE), ({ request }) => {
    const params = new URL(request.url).searchParams;
    const search = params.get('search')?.toLowerCase() ?? '';
    const rows = WEBSITE_SITES.filter(({ name, domain }) =>
      `${name} ${domain}`.toLowerCase().includes(search),
    ).sort(
      (first, second) =>
        Number(isActive(second)) - Number(isActive(first)) ||
        second.created_at.localeCompare(first.created_at),
    );
    return success(paginate(rows, params));
  }),
  http.post<never, CreateSiteDto>(apiUrl(BASE), async ({ request }) => {
    const dto = await request.json();
    const name = dto.name.trim();
    const domain = dto.domain.trim().toLowerCase();
    if (!name || name.length > NAME_MAX || !DOMAIN.test(domain)) {
      return failure(
        'VALIDATION_FAILED',
        'Enter a name and a website address like cardora.example',
      );
    }
    if (WEBSITE_SITES.some((site) => isActive(site) && site.domain === domain)) {
      return failure('ALREADY_EXISTS', 'This website already has a working key');
    }
    // Only the prefix and the last 4 are kept, as the backend keeps only a hash
    const key = `wf_${crypto.randomUUID().replaceAll('-', '')}`;
    const site: WebsiteSite = {
      id: `site_${crypto.randomUUID().slice(0, 8)}`,
      name,
      domain,
      prefix: key.slice(0, PREFIX_LENGTH),
      last_four: key.slice(-LAST_FOUR),
      leads_count: 0,
      last_lead_at: null,
      created_at: new Date().toISOString(),
      status: 'waiting',
    };
    WEBSITE_SITES.push(site);
    syncIntegration();
    const answer: CreatedSite = {
      ...site,
      key,
      // The real backend builds it from its PUBLIC_URL; the demo from the same API base
      webhook_url: `${new URL(apiUrl('/forms/leads'), request.url).href}?key=${key}`,
    };
    return created(answer, 'Website added');
  }),
  // The real backend runs a sample lead through the key; the demo only counts it
  http.post<IdParams>(apiUrl(`${BASE}/:id/test`), ({ params }) => {
    const site = findSite(params.id);
    if (!site) return notFound();
    if (!isActive(site)) return failure('INVALID_STATE', 'This key is revoked');
    Object.assign(site, {
      leads_count: site.leads_count + 1,
      last_lead_at: new Date().toISOString(),
      status: 'receiving',
    });
    const leadId = `lead_test_${site.leads_count}`;
    logTest(site, leadId);
    return success({ lead_id: leadId }, 'Test lead sent');
  }),
  http.post<IdParams>(apiUrl(`${BASE}/:id/revoke`), ({ params }) => {
    const site = findSite(params.id);
    if (!site) return notFound();
    site.status = 'revoked';
    syncIntegration();
    return success(site, 'Key revoked');
  }),
  http.get<never>(apiUrl(`${ROOT}/requests`), ({ request }) => {
    const params = new URL(request.url).searchParams;
    const siteId = params.get('site_id');
    const status = params.get('status');
    const from = params.get('from');
    const to = params.get('to');
    const search = params.get('search')?.toLowerCase();
    const rows = FORM_REQUESTS.filter(
      (row) =>
        (!siteId || row.site_id === siteId) &&
        (!status || (row.status_code >= HTTP_BAD_REQUEST ? 'failed' : 'success') === status) &&
        (!from || dayOf(row.at) >= from) &&
        (!to || dayOf(row.at) <= to) &&
        (!search ||
          `${row.result} ${row.site_domain} ${row.request_body ?? ''}`
            .toLowerCase()
            .includes(search)),
    ).map(toLog);
    return success(paginate(rows, params));
  }),
  http.get<IdParams>(apiUrl(`${ROOT}/requests/:id`), ({ params }) => {
    const row = FORM_REQUESTS.find(({ id }) => id === params.id);
    return row ? success(row) : notFound();
  }),
];

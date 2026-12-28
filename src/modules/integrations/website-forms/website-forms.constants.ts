import type { TableHeader } from '@/shared/components/ui/ui.types';
import type { LabelledTone, SelectOption } from '@/shared/types/common.types';
import type { SiteStatus, WebsiteFormsTab } from './website-forms.types';

/** Where a website's server sends each form, after the API base. */
export const FORMS_PATH = '/forms/leads';

export const SITE_STATUSES: Readonly<Record<SiteStatus, LabelledTone>> = {
  waiting: { label: 'Waiting for first lead', tone: 'warning' },
  receiving: { label: 'Receiving', tone: 'success' },
  revoked: { label: 'Revoked', tone: 'danger' },
};

export const SITE_HEADERS: readonly TableHeader<string>[] = [
  { label: 'Website' },
  { label: 'Key' },
  { label: 'Leads' },
  { label: 'Last lead' },
  { label: 'Status' },
  { label: 'Actions', className: 'text-right pr-3' },
];

export const WEBSITE_TEXT = {
  HOW: 'How it works',
  STEP_ADD: 'Add each website: it gets its own key.',
  STEP_SEND: 'The website\u2019s server sends every form, as any JSON with a phone or an email, to',
  STEP_HOOK:
    'No developer? Paste the webhook link into the form tool (WordPress, Webflow, Zapier).',
  STEP_LEADS: 'Each form becomes a lead; nothing changes on the website.',
  SITES: 'Websites',
  SITES_HINT: 'One key per website, so you see where each lead came from.',
  ADD: 'Add website',
  SEARCH: 'Search websites',
  UNIT: 'websites',
  EMPTY: 'No website yet',
  EMPTY_HINT: 'Add your first website to get its key.',
  NO_MATCH: 'No website matches.',
  NAME: 'Name',
  NAME_PLACEHOLDER: 'For example Cardora main site',
  DOMAIN: 'Website address',
  DOMAIN_PLACEHOLDER: 'cardora.example',
  CREATE: 'Create key',
  ADDED: 'Website added.',
  NEW_SITE: 'Key created for',
  NEW_SITE_HINT:
    'Copy it now and give it to the website\u2019s developer. It will not be shown again.',
  KEY: 'API key',
  WEBHOOK: 'Webhook link',
  COPY_KEY: 'Copy key',
  COPY_LINK: 'Copy link',
  DONE: 'Done',
  SEND_TEST: 'Send test',
  TEST_SENT: 'Test lead sent: it is in Leads now.',
  REVOKE: 'Revoke',
  REVOKE_TITLE: 'Revoke this website\u2019s key?',
  REVOKE_TEXT: 'Its forms stop sending leads at once. Leads already in the CRM stay.',
  REVOKED: 'Key revoked.',
  NONE: '—',
  TABS: 'Website forms sections',
  VIEW_LOG: 'View log',
  WEBSITE: 'Website',
  SEARCH_LOG: 'Search result, website, name or phone',
  STATUS: 'Status',
  ONLY: 'Only',
  SHOW_ALL: 'Show all websites',
  NO_REQUESTS: 'No form received yet',
  NO_REQUESTS_HINT: 'Forms show here as soon as a website sends them. Try Send test.',
  REQUESTS: 'requests',
} as const;

export const WEBSITE_TABS: readonly SelectOption<WebsiteFormsTab>[] = [
  { value: 'sites', label: 'Websites' },
  { value: 'activity', label: 'Activity log' },
];

import { delay, http } from 'msw';
import { ENV } from '@/shared/constants/env.constants';
import { apiUrl } from '../mock-utils';
import { appointmentsHandlers } from './appointments.handlers';
import { bdcQueueHandlers } from './bdc-queue.handlers';
import { calendarHandlers } from './calendar.handlers';
import { callsHandlers } from './calls.handlers';
import { conversationsHandlers } from './conversations.handlers';
import { customersHandlers } from './customers.handlers';
import { dealsHandlers } from './deals.handlers';
import { homeHandlers } from './home.handlers';
import { integrationsHandlers } from './integrations.handlers';
import { inventoryHandlers } from './inventory.handlers';
import { leadNotesHandlers } from './lead-notes.handlers';
import { leadUpdateHandlers } from './lead-update.handlers';
import { leadsHandlers } from './leads.handlers';
import { liveHandlers } from './live.handlers';
import { partnerApiHandlers } from './partner-api.handlers';
import { websiteFormsHandlers } from './website-forms.handlers';
import { opportunitiesHandlers } from './opportunities.handlers';
import { pipelinesHandlers } from './pipelines.handlers';
import { savedFiltersHandlers } from './saved-filters.handlers';
import { searchHandlers } from './search.handlers';
import { staticCrmHandlers } from './static-crm.handlers';
import { staticAdminHandlers } from './static-admin.handlers';
import { staticAuthHandlers } from './static-auth.handlers';
import { tasksHandlers } from './tasks.handlers';
import { teamChatChannelsHandlers } from './team-chat-channels.handlers';
import { teamChatHandlers } from './team-chat.handlers';
import { settingsHandlers } from './settings.handlers';
import { auditHandlers } from './audit.handlers';
import { reportsHandlers } from './reports.handlers';
import { customColumnsHandlers } from './custom-columns.handlers';
import { viewsHandlers } from './views.handlers';

/** A short wait on every call, so the loading states show as they will with the real API. */
const MOCK_DELAY_MS = 200;
const latency = http.all(apiUrl('/*'), async () => {
  await delay(MOCK_DELAY_MS);
});

/**
 * With a backend, the live handlers come first: connected modules go to it, without the wait. On the
 * static demo nothing leaves the browser.
 */
export const handlers = [
  ...(ENV.IS_STATIC
    ? [latency, ...staticAuthHandlers, ...staticAdminHandlers, ...staticCrmHandlers]
    : [...liveHandlers, latency]),
  ...homeHandlers,
  ...inventoryHandlers,
  ...partnerApiHandlers,
  ...websiteFormsHandlers,
  ...customersHandlers,
  ...integrationsHandlers,
  ...leadsHandlers,
  ...leadUpdateHandlers,
  ...leadNotesHandlers,
  ...opportunitiesHandlers,
  ...dealsHandlers,
  ...appointmentsHandlers,
  ...calendarHandlers,
  ...tasksHandlers,
  ...bdcQueueHandlers,
  ...callsHandlers,
  ...teamChatHandlers,
  ...teamChatChannelsHandlers,
  ...settingsHandlers,
  ...auditHandlers,
  ...reportsHandlers,
  ...conversationsHandlers,
  ...searchHandlers,
  ...viewsHandlers,
  ...customColumnsHandlers,
  ...pipelinesHandlers,
  ...savedFiltersHandlers,
];

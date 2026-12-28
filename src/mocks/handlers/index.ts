import { delay, http } from 'msw';
import { apiUrl } from '../mock-utils';
import { appointmentsHandlers } from './appointments.handlers';
import { authHandlers } from './auth.handlers';
import { bdcQueueHandlers } from './bdc-queue.handlers';
import { callsHandlers } from './calls.handlers';
import { conversationsHandlers } from './conversations.handlers';
import { appraisalsHandlers } from './appraisals.handlers';
import { vehicleInterestsHandlers } from './vehicle-interests.handlers';
import { creditHandlers } from './credit.handlers';
import { customersHandlers } from './customers.handlers';
import { dealsHandlers } from './deals.handlers';
import { homeHandlers } from './home.handlers';
import { integrationsHandlers } from './integrations.handlers';
import { inviteHandlers } from './invite.handlers';
import { importsHandlers } from './imports.handlers';
import { inventoryHandlers } from './inventory.handlers';
import { leadNotesHandlers } from './lead-notes.handlers';
import { leadUpdateHandlers } from './lead-update.handlers';
import { leadsHandlers } from './leads.handlers';
import { partnerApiHandlers } from './partner-api.handlers';
import { websiteFormsHandlers } from './website-forms.handlers';
import { opportunitiesHandlers } from './opportunities.handlers';
import { platformUsersHandlers } from './platform-users.handlers';
import { platformHandlers } from './platform.handlers';
import { searchHandlers } from './search.handlers';
import { sessionHandlers } from './session.handlers';
import { tasksHandlers } from './tasks.handlers';
import { teamChatChannelsHandlers } from './team-chat-channels.handlers';
import { teamChatHandlers } from './team-chat.handlers';
import { settingsHandlers } from './settings.handlers';
import { auditHandlers } from './audit.handlers';
import { quoteHandlers } from './quote.handlers';
import { reportsHandlers } from './reports.handlers';
import { workspaceHandlers } from './workspace.handlers';

/** A short wait on every call, so the loading states show as they will with the real API. */
const MOCK_DELAY_MS = 200;
const latency = http.all(apiUrl('/*'), async () => {
  await delay(MOCK_DELAY_MS);
});

/** The session handlers come first: they refuse changes in a read-only view. */
export const handlers = [
  latency,
  ...sessionHandlers,
  ...authHandlers,
  ...inviteHandlers,
  ...workspaceHandlers,
  ...platformHandlers,
  ...platformUsersHandlers,
  ...homeHandlers,
  ...inventoryHandlers,
  ...partnerApiHandlers,
  ...websiteFormsHandlers,
  ...customersHandlers,
  ...integrationsHandlers,
  ...leadsHandlers,
  ...importsHandlers,
  ...leadUpdateHandlers,
  ...leadNotesHandlers,
  ...creditHandlers,
  ...appraisalsHandlers,
  ...vehicleInterestsHandlers,
  ...opportunitiesHandlers,
  ...dealsHandlers,
  ...appointmentsHandlers,
  ...tasksHandlers,
  ...bdcQueueHandlers,
  ...callsHandlers,
  ...teamChatHandlers,
  ...teamChatChannelsHandlers,
  ...settingsHandlers,
  ...auditHandlers,
  ...quoteHandlers,
  ...reportsHandlers,
  ...conversationsHandlers,
  ...searchHandlers,
];

import type { LeadColumnFields } from '@/modules/leads';
import type { MockLead } from '../mocks.types';
import { activityAt } from '../mock-utils';
import { changeFields, contactOf, fieldsOf } from './lead-extras.data';
import { dealInfoOf } from './lead-profile.data';
import { LOCATIONS } from './locations.data';
import { leadStageOf } from './lead-stage.data';
import { USERS } from './users.data';

/** Sources of the first page that no other demo lead has, so every kind of icon shows. */
const FIRST_SOURCES: Readonly<Record<string, string>> = {
  'lead-3': 'instagram',
  'lead-4': 'whatsapp',
  'lead-5': 'text_message',
  'lead-7': 'email',
};
/** Customers who only want to sell their car. */
const ONLY_SELL: readonly string[] = ['lead-11', 'lead-24', 'lead-38', 'lead-52'];
const HELPERS = [USERS.devin, USERS.laura, USERS.vivek];
/** Every third lead with a salesperson has a second one. */
const HELPED_EVERY = 3;

/** Written once onto the seeded leads: the second salesperson and the rarer sources. */
export const seedColumns = (leads: MockLead[]): void =>
  leads.forEach((lead, index) => {
    const helpers = HELPERS.filter(({ id }) => id !== lead.owner?.id);
    lead.secondary_owner =
      lead.owner && index % HELPED_EVERY === 0 ? (helpers[index % helpers.length] ?? null) : null;
    if (ONLY_SELL.includes(lead.id)) changeFields(lead, { lead_type: 'only_sell' });
    lead.source_id = FIRST_SOURCES[lead.id] ?? lead.source_id;
    if (lead.source_id !== 'meta_ads') lead.campaign_id = null;
  });

/** From the log of the lead, so a change in the demo moves the updated date. */
const datesOf = (lead: MockLead) => {
  const dates = [activityAt(lead), ...lead.log.map(({ at }) => at)].sort();
  return { created_at: lead.created_at ?? dates[0], updated_at: dates.at(-1) };
};

/** What the backend would look up for the columns of the lead list. */
export const columnFieldsOf = (lead: MockLead): LeadColumnFields => {
  const { profile } = dealInfoOf(lead);
  return {
    ...leadStageOf(lead),
    lead_type: fieldsOf(lead).lead_type,
    store_name: Object.values(LOCATIONS).find(({ id }) => id === lead.store_id)?.name ?? '',
    mobile: contactOf(lead).mobile,
    budget_min: profile.budget_min,
    budget_max: profile.budget_max,
    ...datesOf(lead),
  };
};

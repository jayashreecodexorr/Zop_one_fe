import type { LeadPeople } from './lead-options.types';
import type { LeadDetail, UpdateLeadDto } from './leads.types';

export const peopleOf = (lead: LeadDetail | undefined): LeadPeople => ({
  owner_id: lead?.owner?.id ?? '',
  bdc_ids: lead?.bdc.map(({ id }) => id) ?? [],
  finance_advisor_id: lead?.fields?.finance_advisor_id ?? '',
});

/** Only the people that changed, for PATCH /leads/:id. */
export const peopleChanges = (saved: LeadPeople, now: LeadPeople): UpdateLeadDto => ({
  ...(now.owner_id && now.owner_id !== saved.owner_id && { owner_id: now.owner_id }),
  ...(now.bdc_ids.join() !== saved.bdc_ids.join() && { bdc_ids: now.bdc_ids }),
  ...(now.finance_advisor_id !== saved.finance_advisor_id && {
    finance_advisor_id: now.finance_advisor_id || null,
  }),
});

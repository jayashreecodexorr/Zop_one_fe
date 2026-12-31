import type { UserSummary } from '@/shared/types/user.types';
import type { AssignLeadFields, MockLead } from '../mocks.types';
import { USERS } from './users.data';

const personOf = (id: string | null | undefined): UserSummary | null =>
  Object.values(USERS).find((user) => user.id === id) ?? null;

/** Who works on the lead and where it is, from the form; what is not sent stays. */
export const assignLead = (lead: MockLead, dto: AssignLeadFields): void => {
  if (dto.owner_id) lead.owner = personOf(dto.owner_id);
  if (lead.secondary_owner?.id === lead.owner?.id) lead.secondary_owner = null;
  if (dto.pipeline_id) lead.pipeline_id = dto.pipeline_id;
  if (dto.stage_id !== undefined) lead.stage_id = dto.stage_id;
};

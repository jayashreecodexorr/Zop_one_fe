import { SearchSelect } from '@/shared/components/ui/search-select';
import { usePeople } from '../hooks/use-people';
import type { LeadPeopleFieldsProps } from '../lead-options.types';
import { TEAM_TEXT } from '../leads.constants';
import { FormField } from './create/form-field';
import { PeopleSelect } from './people-select';

const BOX = 'h-9 rounded-lg';

/** The salesperson, the BDC agents and the finance advisor of a lead. */
export function LeadPeopleFields({ value, onChange, lead }: LeadPeopleFieldsProps) {
  const { options } = usePeople(lead?.owner ? [lead.owner] : []);
  // The owner of a saved lead can be changed, but not removed
  const ownerHint = lead ? TEAM_TEXT.UNASSIGNED : TEAM_TEXT.ME;

  return (
    <>
      <FormField label={TEAM_TEXT.OWNER}>
        <SearchSelect
          label={TEAM_TEXT.OWNER}
          options={options}
          value={value.owner_id}
          onChange={(ownerId) => onChange({ owner_id: ownerId })}
          placeholder={lead && value.owner_id ? undefined : ownerHint}
          className={BOX}
        />
      </FormField>
      <FormField label={TEAM_TEXT.BDC}>
        <PeopleSelect
          label={TEAM_TEXT.BDC}
          value={value.bdc_ids}
          onChange={(bdcIds) => onChange({ bdc_ids: bdcIds })}
          saved={lead?.bdc}
          className="rounded-lg"
        />
      </FormField>
      <FormField label={TEAM_TEXT.FINANCE}>
        <SearchSelect
          label={TEAM_TEXT.FINANCE}
          options={options}
          value={value.finance_advisor_id}
          onChange={(advisorId) => onChange({ finance_advisor_id: advisorId })}
          placeholder={TEAM_TEXT.NONE}
          className={BOX}
        />
      </FormField>
    </>
  );
}

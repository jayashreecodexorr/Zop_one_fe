import { useGetMeQuery } from '@/modules/auth';
import { usePeople } from '../../hooks/use-people';
import { TEAM_TEXT } from '../../leads.constants';
import { PeopleSelect } from '../people-select';
import { FormRow, FormSearch } from './form-field';
import { CREATE_LEAD_TEXT } from './lead-create.constants';
import type { LeadPeopleRowsProps } from './lead-create.types';

/** Who works on the lead. */
export function LeadPeopleRows({
  values,
  field,
  onChange,
  bdcIds,
  onBdcChange,
  lead,
}: LeadPeopleRowsProps) {
  const { data: me } = useGetMeQuery();
  const { options } = usePeople([
    ...(lead?.owner ? [lead.owner] : []),
    ...(!lead && me ? [{ id: me.id, name: me.name, title: CREATE_LEAD_TEXT.YOU }] : []),
  ]);

  return (
    <>
      <FormSearch
        label={CREATE_LEAD_TEXT.ASSIGNED_TO}
        isRequired
        options={options}
        value={values.owner_id}
        placeholder={TEAM_TEXT.NONE}
        error={field('owner_id').error}
        onChange={(owner) => onChange({ owner_id: owner })}
      />
      <FormRow label={TEAM_TEXT.BDC_AGENT}>
        <PeopleSelect
          label={TEAM_TEXT.BDC_AGENT}
          value={bdcIds}
          onChange={onBdcChange}
          saved={lead?.bdc}
          className="rounded-md"
        />
      </FormRow>
    </>
  );
}

import { Avatar } from '@/shared/components/ui/avatar';
import { useGetLeadStatsQuery } from '../../leads.api';
import { SOURCE_OPTIONS, TYPE_OPTIONS } from '../../leads.constants';
import { ChipGroup } from './chip-group';
import { FormField, FormInput, FormSelect } from './form-field';
import { CREATE_LEAD_TEXT, STAGE_OPTIONS } from './lead-create.constants';
import type { LeadDetailsSectionProps } from './lead-create.types';
import { SectionCard } from './section-card';

export function LeadDetailsSection({ values, field, onChange }: LeadDetailsSectionProps) {
  const { data: stats } = useGetLeadStatsQuery();
  const team = stats?.owners ?? [];
  const people = team.map(({ id, name, title }) => ({ value: id, label: `${name} (${title})` }));
  const avatarOf = (id: string) => {
    const person = team.find((member) => member.id === id);
    return person && <Avatar name={person.name} size="xs" />;
  };

  return (
    <SectionCard number={2} title={CREATE_LEAD_TEXT.DETAILS}>
      <div className="grid gap-x-4 gap-y-2.5 sm:grid-cols-2">
        <FormSelect
          label={CREATE_LEAD_TEXT.SOURCE}
          isRequired
          options={SOURCE_OPTIONS}
          value={values.source}
          onChange={(source) => source && onChange({ source })}
        />
        <FormInput
          label={CREATE_LEAD_TEXT.CAMPAIGN}
          placeholder={CREATE_LEAD_TEXT.OPTIONAL}
          {...field('campaign')}
        />
        <FormSelect
          label={CREATE_LEAD_TEXT.ASSIGNED_TO}
          placeholder={CREATE_LEAD_TEXT.UNASSIGNED}
          options={people}
          value={values.owner_id}
          onChange={(ownerId) => onChange({ owner_id: ownerId })}
          icon={avatarOf(values.owner_id)}
        />
        <FormSelect
          label={CREATE_LEAD_TEXT.BDC_AGENT}
          placeholder={CREATE_LEAD_TEXT.NO_BDC_AGENT}
          options={people}
          value={values.bdc_agent_id}
          onChange={(bdcAgentId) => onChange({ bdc_agent_id: bdcAgentId })}
          icon={avatarOf(values.bdc_agent_id)}
        />
        <FormSelect
          label={CREATE_LEAD_TEXT.STAGE}
          options={STAGE_OPTIONS}
          value={values.journey_stage}
          onChange={(journeyStage) => journeyStage && onChange({ journey_stage: journeyStage })}
        />
      </div>
      <FormField label={CREATE_LEAD_TEXT.TYPE} className="sm:flex-row sm:items-center sm:gap-4">
        <ChipGroup
          label={CREATE_LEAD_TEXT.TYPE}
          options={TYPE_OPTIONS}
          value={values.type}
          onChange={(type) => onChange({ type })}
        />
      </FormField>
    </SectionCard>
  );
}

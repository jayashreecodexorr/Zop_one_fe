import { SearchSelect } from '@/shared/components/ui/search-select';
import { useAddOption, useLeadOptions } from '../../hooks/use-lead-options';
import { useLeadStatuses } from '../../hooks/use-lead-statuses';
import { LeadPeopleFields } from '../lead-people-fields';
import { ChipGroup } from './chip-group';
import { FormField, FormSelect } from './form-field';
import { CREATE_LEAD_TEXT } from './lead-create.constants';
import type { LeadDetailsSectionProps } from './lead-create.types';
import { SectionCard } from './section-card';

const BOX = 'h-9 rounded-lg';
const CHIPS = 'sm:flex-row sm:items-center sm:gap-4 [&>span]:sm:w-24';

export function LeadDetailsSection({
  values,
  onChange,
  lead,
  people,
  onPeopleChange,
}: LeadDetailsSectionProps) {
  const { optionsOf } = useLeadOptions();
  const addSource = useAddOption('lead_source');
  const { source_id: source } = values;
  const addSubsource = useAddOption('lead_subsource', source);
  const addCampaign = useAddOption('campaign', source);
  const { openOptionsOf } = useLeadStatuses();

  /** A subsource or campaign of the old source goes away; one of every source stays. */
  const changeSource = (next: string) => {
    const kept = (kind: 'lead_subsource' | 'campaign', code: string) =>
      optionsOf(kind, '', next).some(({ value }) => value === code) ? code : '';
    onChange({
      source_id: next,
      subsource_id: kept('lead_subsource', values.subsource_id),
      campaign_id: kept('campaign', values.campaign_id),
    });
  };

  return (
    <SectionCard number={2} title={CREATE_LEAD_TEXT.DETAILS}>
      <div className="grid gap-x-4 gap-y-2.5 sm:grid-cols-2">
        <FormField label={CREATE_LEAD_TEXT.SOURCE} isRequired>
          <SearchSelect
            label={CREATE_LEAD_TEXT.SOURCE}
            options={optionsOf('lead_source', source)}
            value={source}
            onChange={changeSource}
            onAdd={addSource}
            className={BOX}
          />
        </FormField>
        <FormField label={CREATE_LEAD_TEXT.SUBSOURCE}>
          <SearchSelect
            label={CREATE_LEAD_TEXT.SUBSOURCE}
            placeholder={CREATE_LEAD_TEXT.OPTIONAL}
            options={optionsOf('lead_subsource', values.subsource_id, source)}
            value={values.subsource_id}
            onChange={(subsource) => onChange({ subsource_id: subsource })}
            onAdd={addSubsource}
            className={BOX}
          />
        </FormField>
        <FormField label={CREATE_LEAD_TEXT.CAMPAIGN}>
          <SearchSelect
            label={CREATE_LEAD_TEXT.CAMPAIGN}
            placeholder={CREATE_LEAD_TEXT.OPTIONAL}
            options={optionsOf('campaign', values.campaign_id, source)}
            value={values.campaign_id}
            onChange={(campaign) => onChange({ campaign_id: campaign })}
            onAdd={addCampaign}
            className={BOX}
          />
        </FormField>
        {!lead && (
          <FormSelect
            label={CREATE_LEAD_TEXT.STATUS}
            options={openOptionsOf(values.status_code)}
            value={values.status_code}
            onChange={(status) => status && onChange({ status_code: status })}
          />
        )}
        <LeadPeopleFields value={people} onChange={onPeopleChange} lead={lead} />
      </div>
      <FormField label={CREATE_LEAD_TEXT.TYPE} className={CHIPS}>
        <ChipGroup
          label={CREATE_LEAD_TEXT.TYPE}
          options={optionsOf('lead_type', values.lead_type)}
          value={values.lead_type}
          onChange={(type) => type && onChange({ lead_type: type })}
        />
      </FormField>
      <FormField label={CREATE_LEAD_TEXT.PURCHASE} className={CHIPS}>
        <ChipGroup
          label={CREATE_LEAD_TEXT.PURCHASE}
          options={optionsOf('purchase_type', values.purchase_type)}
          value={values.purchase_type}
          onChange={(type) => type && onChange({ purchase_type: type })}
        />
      </FormField>
    </SectionCard>
  );
}
